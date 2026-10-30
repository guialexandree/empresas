import { Controller, Get, Param, Query } from '@nestjs/common'
import { QueryBus } from '@nestjs/cqrs'
import { ApiTags } from '@nestjs/swagger'
import { GetEmpresaQuery } from '@/2-application/empresa/queries/get-empresa/get-empresa.query'
import { GetEmpresasQuery } from '@/2-application/empresa/queries/get-empresas/get-empresas.query'
import { GetEmpresasFilters } from '@/2-application/empresa/queries/get-empresas/get-empresas.filters'

@ApiTags('Empresas')
@Controller('companies')
export class EmpresaController {
  constructor(private readonly queries: QueryBus) {}

  @Get(':cnpjBasico')
  get(@Param('cnpjBasico') id: string) {
    return this.queries.execute(new GetEmpresaQuery(id))
  }

  @Get()
  list(@Query() filters: GetEmpresasFilters) {
    return this.queries.execute(new GetEmpresasQuery(filters))
  }
}
