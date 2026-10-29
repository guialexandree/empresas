import { Controller, Get, Param, Query } from '@nestjs/common'
import { QueryBus } from '@nestjs/cqrs'
import { ApiTags } from '@nestjs/swagger'
import { GetEstablishmentQuery } from '@/2-application/establishment/queries/get-establishment/get-establishment.query'
import { GetEstablishmentsQuery } from '@/2-application/establishment/queries/get-establishments/get-establishments.query'
import {
  parseFilters,
  parsePage,
} from '@/2-application/shared/queries/catalog-filters'
import { GetCatalogQueryDto } from '@/2-application/shared/queries/catalog-query.dto'

@ApiTags('Estabelecimentos')
@Controller('establishments')
export class EstablishmentController {
  constructor(private readonly queries: QueryBus) {}

  @Get(':cnpj')
  get(@Param('cnpj') id: string) {
    return this.queries.execute(new GetEstablishmentQuery(id))
  }

  @Get()
  list(@Query() raw: GetCatalogQueryDto) {
    const { pagina, tamanhoPagina, ...filters } = raw
    const page = parsePage(pagina, tamanhoPagina)
    return this.queries.execute(
      new GetEstablishmentsQuery(
        parseFilters(filters),
        page.pagina,
        page.tamanhoPagina,
      ),
    )
  }
}
