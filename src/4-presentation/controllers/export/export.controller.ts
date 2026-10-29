import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Query,
  Res,
  UseGuards,
  ConflictException,
  NotFoundException,
  ParseUUIDPipe,
  HttpCode,
} from '@nestjs/common'
import { QueryBus } from '@nestjs/cqrs'
import { ApiBody, ApiSecurity, ApiTags } from '@nestjs/swagger'
import { Response } from 'express'
import { createReadStream } from 'node:fs'
import { stat } from 'node:fs/promises'
import { join } from 'node:path'
import { ValidatingCommandBus } from '@/3-infra/crqs/command-validator'
import { AdminGuard } from '@/4-presentation/controllers/admin.guard'
import {
  CreateExportDto,
  PreviewExportDto,
} from '@/2-application/export/commands/create-export/create-export.dto'
import { CreateExportCommand } from '@/2-application/export/commands/create-export/create-export.command'
import { CancelExportCommand } from '@/2-application/export/commands/cancel-export/cancel-export.command'
import { RetryExportCommand } from '@/2-application/export/commands/retry-export/retry-export.command'
import { GetExportPreviewQuery } from '@/2-application/export/queries/get-export-preview/get-export-preview.query'
import { GetExportsQuery } from '@/2-application/export/queries/get-exports/get-exports.query'
import { GetExportQuery } from '@/2-application/export/queries/get-export/get-export.query'
import { GetExportItemsQuery } from '@/2-application/export/queries/get-export-items/get-export-items.query'
import {
  parseDays,
  parseFilters,
  parsePage,
} from '@/2-application/shared/queries/catalog-filters'

@ApiTags('Exportações')
@ApiSecurity('admin-key')
@UseGuards(AdminGuard)
@Controller('exports')
export class ExportController {
  constructor(
    private readonly commands: ValidatingCommandBus,
    private readonly queries: QueryBus,
  ) {}
  @Post() @ApiBody({ type: CreateExportDto }) create(
    @Body() body: CreateExportDto,
  ) {
    return this.commands.execute(new CreateExportCommand(body))
  }
  @Post('preview') @HttpCode(200) @ApiBody({ type: PreviewExportDto }) preview(
    @Body() body: PreviewExportDto,
  ) {
    return this.queries.execute(
      new GetExportPreviewQuery(
        parseFilters(body.filters),
        parseDays(body.excludeExportedWithinDays),
      ),
    )
  }
  @Get() list() {
    return this.queries.execute(new GetExportsQuery())
  }
  @Get(':id') get(@Param('id', ParseUUIDPipe) id: string) {
    return this.queries.execute(new GetExportQuery(id))
  }
  @Get(':id/items') items(
    @Param('id', ParseUUIDPipe) id: string,
    @Query() query: Record<string, unknown>,
  ) {
    const page = parsePage(query.pagina, query.tamanhoPagina)
    return this.queries.execute(
      new GetExportItemsQuery(id, page.pagina, page.tamanhoPagina),
    )
  }
  @Post(':id/cancel') @HttpCode(200) cancel(
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.commands.execute(new CancelExportCommand(id))
  }
  @Post(':id/retry') @HttpCode(200) retry(
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.commands.execute(new RetryExportCommand(id))
  }
  @Get(':id/download') async download(
    @Param('id', ParseUUIDPipe) id: string,
    @Res() response: Response,
  ) {
    const row = await this.queries.execute(new GetExportQuery(id))
    if (!row.arquivo_disponivel)
      throw new ConflictException('Arquivo indisponível')
    const path = join(process.env.EXPORT_DIR ?? '/data/exports', `${id}.csv`)
    await stat(path).catch(() => {
      throw new NotFoundException('Arquivo não encontrado')
    })
    response.setHeader('Content-Type', 'text/csv; charset=utf-8')
    response.setHeader(
      'Content-Disposition',
      `attachment; filename="${id}.csv"`,
    )
    createReadStream(path).pipe(response)
  }
}
