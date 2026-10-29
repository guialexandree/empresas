import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common'
import { QueryBus } from '@nestjs/cqrs'
import { ApiBody, ApiSecurity, ApiTags } from '@nestjs/swagger'
import { ValidatingCommandBus } from '@/3-infra/crqs/command-validator'
import { AdminGuard } from '@/4-presentation/controllers/admin.guard'
import {
  CreateCompanyDto,
  UpdateCompanyDto,
} from '@/2-application/company/commands/create-company/create-company.dto'
import { CreateCompanyCommand } from '@/2-application/company/commands/create-company/create-company.command'
import { UpdateCompanyCommand } from '@/2-application/company/commands/update-company/update-company.command'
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
  constructor(
    private readonly commands: ValidatingCommandBus,
    private readonly queries: QueryBus,
  ) {}
  @Post()
  @UseGuards(AdminGuard)
  @ApiSecurity('admin-key')
  @ApiBody({ type: CreateCompanyDto })
  create(@Body() body: CreateCompanyDto) {
    return this.commands.execute(new CreateCompanyCommand(body))
  }
  @Patch(':cnpjBasico')
  @UseGuards(AdminGuard)
  @ApiSecurity('admin-key')
  @ApiBody({ type: UpdateCompanyDto })
  update(@Param('cnpjBasico') id: string, @Body() body: UpdateCompanyDto) {
    return this.commands.execute(new UpdateCompanyCommand(id, body))
  }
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
