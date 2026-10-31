import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  UseGuards,
  ParseUUIDPipe,
  HttpCode,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common'
import { QueryBus } from '@nestjs/cqrs'
import {
  ApiBody,
  ApiConsumes,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiOperation,
  ApiSecurity,
  ApiTags,
} from '@nestjs/swagger'
import { FileInterceptor } from '@nestjs/platform-express'
import { ValidatingCommandBus } from '@/3-infra/crqs/command-validator'
import { AdminGuard } from '@/4-presentation/controllers/admin.guard'
import { CriarImportacaoCommand } from '@/2-application/importacao/commands/criar-importacao/criar-importacao.command'
import { ReprocessarImportacaoCommand } from '@/2-application/importacao/commands/reprocessar-importacao/reprocessar-importacao.command'
import { CancelarImportacaoCommand } from '@/2-application/importacao/commands/cancelar-importacao/cancelar-importacao.command'
import { ReverterImportacaoCommand } from '@/2-application/importacao/commands/reverter-importacao/reverter-importacao.command'
import { GetImportacaoQuery } from '@/2-application/importacao/queries/get-importacao/get-importacao.query'
import { GetImportacoesQuery } from '@/2-application/importacao/queries/get-importacoes/get-importacoes.query'
import { ArquivoImportacaoEnviado } from '@/3-infra/importacao/arquivo-importacao.service'
import { LimparArquivoImportacaoInterceptor } from '@/4-presentation/controllers/importacao/limpar-arquivo-importacao.interceptor'

@ApiTags('Importações')
// @ApiSecurity('admin-key')
// @UseGuards(AdminGuard)
@Controller('imports')
export class ImportacaoController {
  constructor(
    private readonly commands: ValidatingCommandBus,
    private readonly queries: QueryBus,
  ) {}

  @Post()
  @ApiOperation({ summary: 'Enviar arquivo e criar importação' })
  @ApiCreatedResponse({
    description: 'Importação registrada',
    schema: {
      type: 'object',
      required: ['id'],
      properties: { id: { type: 'string', format: 'uuid' } },
    },
  })
  @UseInterceptors(
    FileInterceptor('file', {
      dest: process.env.IMPORT_DIR ?? '/data/imports',
      limits: { fileSize: 20 * 1024 ** 3, files: 1 },
    }),
    LimparArquivoImportacaoInterceptor,
  )
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      required: ['competencia', 'file'],
      properties: {
        competencia: { type: 'string', example: '2026-10' },
        file: { type: 'string', format: 'binary' },
      },
    },
  })
  create(
    @Body('competencia') competencia: string,
    @UploadedFile() file?: ArquivoImportacaoEnviado,
  ) {
    return this.commands.execute(new CriarImportacaoCommand(competencia, file))
  }

  @Get()
  @ApiOperation({ summary: 'Listar importações recentes' })
  @ApiOkResponse({ description: 'Histórico de importações' })
  list() {
    return this.queries.execute(new GetImportacoesQuery())
  }

  @Get(':id')
  @ApiOperation({ summary: 'Consultar importação pelo ID' })
  @ApiOkResponse({ description: 'Estado e progresso da importação' })
  get(@Param('id', ParseUUIDPipe) id: string) {
    return this.queries.execute(new GetImportacaoQuery(id))
  }

  @Post(':id/retry')
  @HttpCode(200)
  @ApiOperation({ summary: 'Reprocessar importação' })
  @ApiOkResponse({ description: 'Importação recolocada na fila' })
  retry(@Param('id', ParseUUIDPipe) id: string) {
    return this.commands.execute(new ReprocessarImportacaoCommand(id))
  }

  @Post(':id/cancel')
  @HttpCode(200)
  @ApiOperation({ summary: 'Cancelar importação' })
  @ApiOkResponse({ description: 'Cancelamento solicitado' })
  cancel(@Param('id', ParseUUIDPipe) id: string) {
    return this.commands.execute(new CancelarImportacaoCommand(id))
  }

  @Post('rollback/:competencia')
  @HttpCode(200)
  @ApiOperation({ summary: 'Republicar competência importada' })
  @ApiOkResponse({ description: 'Competência publicada novamente' })
  rollback(@Param('competencia') competencia: string) {
    return this.commands.execute(new ReverterImportacaoCommand(competencia))
  }
}
