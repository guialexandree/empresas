import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Query,
  Res,
  ConflictException,
  NotFoundException,
  ParseUUIDPipe,
  HttpCode,
} from '@nestjs/common'
import { QueryBus } from '@nestjs/cqrs'
import {
  ApiBody,
  ApiCreatedResponse,
  ApiExtraModels,
  ApiOkResponse,
  ApiOperation,
  ApiProduces,
  ApiTags,
  getSchemaPath,
} from '@nestjs/swagger'
import { Response } from 'express'
import { createReadStream } from 'node:fs'
import { stat } from 'node:fs/promises'
import { join } from 'node:path'
import { ValidatingCommandBus } from '@/3-infra/crqs/command-validator'
import { CriarExportacaoDto } from '@/2-application/exportacao/commands/criar-exportacao/criar-exportacao.dto'
import {
  FiltrosExportacaoDto,
  PreviaExportacaoDto,
} from '@/2-application/exportacao/queries/get-previa-exportacao/get-previa-exportacao.dto'
import { CriarExportacaoCommand } from '@/2-application/exportacao/commands/criar-exportacao/criar-exportacao.command'
import { CancelarExportacaoCommand } from '@/2-application/exportacao/commands/cancelar-exportacao/cancelar-exportacao.command'
import { ReprocessarExportacaoCommand } from '@/2-application/exportacao/commands/reprocessar-exportacao/reprocessar-exportacao.command'
import { ExcluirExportacaoCommand } from '@/2-application/exportacao/commands/excluir-exportacao/excluir-exportacao.command'
import { GetPreviaExportacaoQuery } from '@/2-application/exportacao/queries/get-previa-exportacao/get-previa-exportacao.query'
import { GetExportacoesQuery } from '@/2-application/exportacao/queries/get-exportacoes/get-exportacoes.query'
import { GetExportacaoQuery } from '@/2-application/exportacao/queries/get-exportacao/get-exportacao.query'
import { GetItensExportacaoQuery } from '@/2-application/exportacao/queries/get-itens-exportacao/get-itens-exportacao.query'
import { PaginationQueryFilters } from '@/3-infra/interfaces/pagination-query.filters'
import { EstabelecimentoExportacaoCsvMapper } from '@/3-infra/exportacao/mappers/estabelecimento-exportacao-csv.mapper'

@ApiTags('Exportações')
// @ApiSecurity('admin-key')
// @UseGuards(AdminGuard)
@Controller('exports')
export class ExportacaoController {
  constructor(
    private readonly commands: ValidatingCommandBus,
    private readonly queries: QueryBus,
  ) {}

  @Post()
  @ApiOperation({ summary: 'Criar exportação CSV ou TXT' })
  @ApiCreatedResponse({
    description: 'Exportação registrada',
    schema: {
      type: 'object',
      required: ['id'],
      properties: { id: { type: 'string', format: 'uuid' } },
    },
  })
  @ApiExtraModels(FiltrosExportacaoDto)
  @ApiBody({
    schema: {
      type: 'object',
      required: ['filters', 'format', 'columns'],
      properties: {
        filters: { $ref: getSchemaPath(FiltrosExportacaoDto) },
        excludeExportedWithinDays: {
          type: 'integer',
          minimum: 1,
          maximum: 36500,
        },
        maxRecords: {
          type: 'integer',
          minimum: 1,
          maximum: 2147483647,
          description:
            'Máximo de CNPJs no arquivo e no histórico desta exportação',
        },
        format: { type: 'string', enum: ['CSV', 'TXT'] },
        columns: {
          type: 'array',
          minItems: 1,
          uniqueItems: true,
          items: {
            type: 'string',
            enum: EstabelecimentoExportacaoCsvMapper.colunasDisponiveis(),
          },
          example: ['cnpj', 'razaoSocial', 'uf'],
          description: 'Para TXT, informe somente ["cnpj"]',
        },
      },
    },
  })
  create(@Body() body: CriarExportacaoDto) {
    return this.commands.execute(
      new CriarExportacaoCommand(body ?? ({} as CriarExportacaoDto)),
    )
  }

  @Post('preview')
  @HttpCode(200)
  @ApiOperation({ summary: 'Consultar prévia da exportação' })
  @ApiOkResponse({
    description: 'Contagem estimada para os filtros informados',
  })
  @ApiBody({ type: PreviaExportacaoDto })
  preview(@Body() body: PreviaExportacaoDto) {
    return this.queries.execute(
      new GetPreviaExportacaoQuery(
        body.filters,
        body.excludeExportedWithinDays ?? null,
      ),
    )
  }

  @Get()
  @ApiOperation({ summary: 'Listar exportações recentes' })
  @ApiOkResponse({ description: 'Histórico de exportações' })
  list() {
    return this.queries.execute(new GetExportacoesQuery())
  }

  @Get(':id')
  @ApiOperation({ summary: 'Consultar exportação pelo ID' })
  @ApiOkResponse({ description: 'Estado e progresso da exportação' })
  get(@Param('id', ParseUUIDPipe) id: string) {
    return this.queries.execute(new GetExportacaoQuery(id))
  }

  @Get(':id/items')
  @ApiOperation({ summary: 'Listar itens de uma exportação' })
  @ApiOkResponse({ description: 'Lista paginada de itens exportados' })
  items(
    @Param('id', ParseUUIDPipe) id: string,
    @Query() filters: PaginationQueryFilters,
  ) {
    return this.queries.execute(new GetItensExportacaoQuery(id, filters))
  }

  @Post(':id/cancel')
  @HttpCode(200)
  @ApiOperation({ summary: 'Cancelar exportação' })
  @ApiOkResponse({ description: 'Cancelamento solicitado' })
  cancel(@Param('id', ParseUUIDPipe) id: string) {
    return this.commands.execute(new CancelarExportacaoCommand(id))
  }

  @Post(':id/retry')
  @HttpCode(200)
  @ApiOperation({ summary: 'Reprocessar exportação' })
  @ApiOkResponse({ description: 'Exportação recolocada na fila' })
  retry(@Param('id', ParseUUIDPipe) id: string) {
    return this.commands.execute(new ReprocessarExportacaoCommand(id))
  }

  @Delete(':id')
  @HttpCode(200)
  @ApiOperation({ summary: 'Excluir exportação finalizada, seus itens e arquivo' })
  @ApiOkResponse({ description: 'Exportação excluída' })
  delete(@Param('id', ParseUUIDPipe) id: string) {
    return this.commands.execute(new ExcluirExportacaoCommand(id))
  }

  @Get(':id/download')
  @ApiOperation({ summary: 'Baixar exportação concluída' })
  @ApiProduces('text/csv', 'text/plain')
  @ApiOkResponse({
    description: 'Arquivo CSV ou TXT da exportação',
    schema: { type: 'string', format: 'binary' },
  })
  async download(
    @Param('id', ParseUUIDPipe) id: string,
    @Res() response: Response,
  ) {
    const row = await this.queries.execute(new GetExportacaoQuery(id))
    if (!row.arquivo_disponivel) {
      throw new ConflictException('Arquivo indisponível')
    }

    const extension = row.formato === 'TXT' ? 'txt' : 'csv'
    const path = join(
      process.env.EXPORT_DIR ?? '/data/exports',
      `${id}.${extension}`,
    )
    await stat(path).catch(() => {
      throw new NotFoundException('Arquivo não encontrado')
    })

    response.setHeader(
      'Content-Type',
      extension === 'txt'
        ? 'text/plain; charset=utf-8'
        : 'text/csv; charset=utf-8',
    )
    response.setHeader(
      'Content-Disposition',
      `attachment; filename="${id}.${extension}"`,
    )

    createReadStream(path).pipe(response)
  }
}
