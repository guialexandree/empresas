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
  CreateEstablishmentDto,
  UpdateEstablishmentDto,
} from '@/2-application/establishment/commands/create-establishment/create-establishment.dto'
import { CreateEstablishmentCommand } from '@/2-application/establishment/commands/create-establishment/create-establishment.command'
import { UpdateEstablishmentCommand } from '@/2-application/establishment/commands/update-establishment/update-establishment.command'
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
  constructor(
    private readonly commands: ValidatingCommandBus,
    private readonly queries: QueryBus,
  ) {}
  @Post()
  @UseGuards(AdminGuard)
  @ApiSecurity('admin-key')
  @ApiBody({ type: CreateEstablishmentDto })
  create(@Body() body: CreateEstablishmentDto) {
    return this.commands.execute(new CreateEstablishmentCommand(body))
  }
  @Patch(':cnpj')
  @UseGuards(AdminGuard)
  @ApiSecurity('admin-key')
  @ApiBody({ type: UpdateEstablishmentDto })
  update(@Param('cnpj') id: string, @Body() body: UpdateEstablishmentDto) {
    return this.commands.execute(new UpdateEstablishmentCommand(id, body))
  }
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
