import { Controller, Get, Param, Query } from '@nestjs/common'
import { QueryBus } from '@nestjs/cqrs'
import { ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger'
import { GetEstabelecimentoQuery } from '@/2-application/estabelecimento/queries/get-estabelecimento/get-estabelecimento.query'
import { GetEstabelecimentosQuery } from '@/2-application/estabelecimento/queries/get-estabelecimentos/get-estabelecimentos.query'
import { GetEstabelecimentosFilters } from '@/2-application/estabelecimento/queries/get-estabelecimentos/get-estabelecimentos.filters'

@ApiTags('Estabelecimentos')
@Controller('establishments')
export class EstabelecimentoController {
  constructor(private readonly queries: QueryBus) {}

  @Get(':cnpj')
  @ApiOperation({ summary: 'Consultar estabelecimento pelo CNPJ' })
  @ApiOkResponse({ description: 'Dados do estabelecimento' })
  get(@Param('cnpj') id: string) {
    return this.queries.execute(new GetEstabelecimentoQuery(id))
  }

  @Get()
  @ApiOperation({ summary: 'Listar estabelecimentos da competência publicada' })
  @ApiOkResponse({ description: 'Lista paginada de estabelecimentos' })
  list(@Query() filters: GetEstabelecimentosFilters) {
    return this.queries.execute(new GetEstabelecimentosQuery(filters))
  }
}
