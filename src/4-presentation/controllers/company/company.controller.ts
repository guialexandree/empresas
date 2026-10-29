import { Controller, Get, Param, Query } from '@nestjs/common'
import { QueryBus } from '@nestjs/cqrs'
import { ApiTags } from '@nestjs/swagger'
import { GetCompanyQuery } from '@/2-application/company/queries/get-company/get-company.query'
import { GetCompaniesQuery } from '@/2-application/company/queries/get-companies/get-companies.query'
import {
  parseFilters,
  parsePage,
} from '@/2-application/shared/queries/catalog-filters'
import { GetCatalogQueryDto } from '@/2-application/shared/queries/catalog-query.dto'

@ApiTags('Empresas')
@Controller('companies')
export class CompanyController {
  constructor(private readonly queries: QueryBus) {}

  @Get(':cnpjBasico')
  get(@Param('cnpjBasico') id: string) {
    return this.queries.execute(new GetCompanyQuery(id))
  }

  @Get()
  list(@Query() raw: GetCatalogQueryDto) {
    const { pagina, tamanhoPagina, ...filters } = raw
    const page = parsePage(pagina, tamanhoPagina)
    return this.queries.execute(
      new GetCompaniesQuery(
        parseFilters(filters),
        page.pagina,
        page.tamanhoPagina,
      ),
    )
  }
}
