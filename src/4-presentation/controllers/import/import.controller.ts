import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  UseGuards,
  ParseUUIDPipe,
  HttpCode,
} from '@nestjs/common'
import { QueryBus } from '@nestjs/cqrs'
import { ApiBody, ApiSecurity, ApiTags } from '@nestjs/swagger'
import { ValidatingCommandBus } from '@/3-infra/crqs/command-validator'
import { AdminGuard } from '@/4-presentation/controllers/admin.guard'
import { CreateImportDto } from '@/2-application/import/commands/create-import/create-import.dto'
import { CreateImportCommand } from '@/2-application/import/commands/create-import/create-import.command'
import { RetryImportCommand } from '@/2-application/import/commands/retry-import/retry-import.command'
import { CancelImportCommand } from '@/2-application/import/commands/cancel-import/cancel-import.command'
import { RollbackImportCommand } from '@/2-application/import/commands/rollback-import/rollback-import.command'
import { GetImportQuery } from '@/2-application/import/queries/get-import/get-import.query'
import { GetImportsQuery } from '@/2-application/import/queries/get-imports/get-imports.query'

@ApiTags('Importações')
@ApiSecurity('admin-key')
@UseGuards(AdminGuard)
@Controller('imports')
export class ImportController {
  constructor(
    private readonly commands: ValidatingCommandBus,
    private readonly queries: QueryBus,
  ) {}
  @Post() @ApiBody({ type: CreateImportDto }) create(
    @Body() body: CreateImportDto,
  ) {
    return this.commands.execute(new CreateImportCommand(body))
  }
  @Get() list() {
    return this.queries.execute(new GetImportsQuery())
  }
  @Get(':id') get(@Param('id', ParseUUIDPipe) id: string) {
    return this.queries.execute(new GetImportQuery(id))
  }
  @Post(':id/retry') @HttpCode(200) retry(
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.commands.execute(new RetryImportCommand(id))
  }
  @Post(':id/cancel') @HttpCode(200) cancel(
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.commands.execute(new CancelImportCommand(id))
  }
  @Post('rollback/:competencia') @HttpCode(200) rollback(
    @Param('competencia') competencia: string,
  ) {
    return this.commands.execute(new RollbackImportCommand(competencia))
  }
}
