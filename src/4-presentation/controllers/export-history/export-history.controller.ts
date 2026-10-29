import { Controller, Get, Param, Query, UseGuards } from '@nestjs/common'
import { QueryBus } from '@nestjs/cqrs'
import { ApiSecurity, ApiTags } from '@nestjs/swagger'
import { AdminGuard } from '@/4-presentation/controllers/admin.guard'
import { PaginationQueryFilters } from '@/3-infra/interfaces/pagination-query.filters'
import { GetCnpjExportHistoryQuery } from '@/2-application/export-history/queries/get-cnpj-export-history/get-cnpj-export-history.query'

@ApiTags('Histórico de exportações')
@ApiSecurity('admin-key')
@UseGuards(AdminGuard)
@Controller('export-history')
export class ExportHistoryController {
  constructor(private readonly queries: QueryBus) {}
  @Get(':cnpj') get(
    @Param('cnpj') cnpj: string,
    @Query() query: PaginationQueryFilters,
  ) {
    return this.queries.execute(
      new GetCnpjExportHistoryQuery(cnpj, query.pagina, query.tamanhoPagina),
    )
  }
}
