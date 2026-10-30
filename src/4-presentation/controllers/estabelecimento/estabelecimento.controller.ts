import { Controller, Get, Param, Query } from '@nestjs/common'
import { QueryBus } from '@nestjs/cqrs'
import { ApiTags } from '@nestjs/swagger'
import { GetEstabelecimentoQuery } from '@/2-application/estabelecimento/queries/get-estabelecimento/get-estabelecimento.query'
import { GetEstabelecimentosQuery } from '@/2-application/estabelecimento/queries/get-estabelecimentos/get-estabelecimentos.query'
import { GetEstabelecimentosFilters } from '@/2-application/estabelecimento/queries/get-estabelecimentos/get-estabelecimentos.filters'

@ApiTags('Estabelecimentos')
@Controller('establishments')
export class EstabelecimentoController {
  constructor(private readonly queries: QueryBus) {}

  @Get(':cnpj')
  get(@Param('cnpj') id: string) {
    return this.queries.execute(new GetEstabelecimentoQuery(id))
  }

  @Get()
  list(@Query() filters: GetEstabelecimentosFilters) {
    return this.queries.execute(new GetEstabelecimentosQuery(filters))
  }
}
