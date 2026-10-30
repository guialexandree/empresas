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
import { ApiBody, ApiConsumes, ApiSecurity, ApiTags } from '@nestjs/swagger'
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
@ApiSecurity('admin-key')
@UseGuards(AdminGuard)
@Controller('imports')
export class ImportacaoController {
  constructor(
    private readonly commands: ValidatingCommandBus,
    private readonly queries: QueryBus,
  ) {}

  @Post()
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
  list() {
    return this.queries.execute(new GetImportacoesQuery())
  }

  @Get(':id')
  get(@Param('id', ParseUUIDPipe) id: string) {
    return this.queries.execute(new GetImportacaoQuery(id))
  }

  @Post(':id/retry')
  @HttpCode(200)
  retry(@Param('id', ParseUUIDPipe) id: string) {
    return this.commands.execute(new ReprocessarImportacaoCommand(id))
  }

  @Post(':id/cancel')
  @HttpCode(200)
  cancel(@Param('id', ParseUUIDPipe) id: string) {
    return this.commands.execute(new CancelarImportacaoCommand(id))
  }

  @Post('rollback/:competencia')
  @HttpCode(200)
  rollback(@Param('competencia') competencia: string) {
    return this.commands.execute(new ReverterImportacaoCommand(competencia))
  }
}
