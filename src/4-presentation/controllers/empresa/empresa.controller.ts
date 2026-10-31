import { Controller, Get, Param, Query } from '@nestjs/common'
import { QueryBus } from '@nestjs/cqrs'
import { ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger'
import { GetEmpresaQuery } from '@/2-application/empresa/queries/get-empresa/get-empresa.query'
import { GetEmpresasQuery } from '@/2-application/empresa/queries/get-empresas/get-empresas.query'
import { GetEmpresasFilters } from '@/2-application/empresa/queries/get-empresas/get-empresas.filters'

@ApiTags('Empresas')
@Controller('companies')
export class EmpresaController {
  constructor(private readonly queries: QueryBus) {}

  @Get(':cnpjBasico')
  @ApiOperation({ summary: 'Consultar empresa pelo CNPJ básico' })
  @ApiOkResponse({ description: 'Dados da empresa' })
  get(@Param('cnpjBasico') id: string) {
    return this.queries.execute(new GetEmpresaQuery(id))
  }

  @Get()
  @ApiOperation({ summary: 'Listar empresas da competência publicada' })
  @ApiOkResponse({ description: 'Lista paginada de empresas' })
  list(@Query() filters: GetEmpresasFilters) {
    return this.queries.execute(new GetEmpresasQuery(filters))
  }
}
