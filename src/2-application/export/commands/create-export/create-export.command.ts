import {
  Command,
  CommandHandler,
  ICommandHandler,
  QueryBus,
} from '@nestjs/cqrs'
import { randomUUID } from 'node:crypto'
import { IUnitOfWork } from '@/3-infra/database/unit-of-work'
import { CommandValidator } from '@/3-infra/crqs/command-validator'
import {
  parseFilters,
  parseDays,
} from '@/2-application/shared/queries/catalog-filters'
import { CreateExportDto } from '@/2-application/export/commands/create-export/create-export.dto'
import { CreateExportCommandValidator } from '@/2-application/export/commands/create-export/create-export.validator'
import { Export } from '@/1-domain/entities/export/export'
import { ExportMapper } from '@/3-infra/database/mapper/export.mapper'
import { ExportEntity } from '@/3-infra/database/typeorm/entities/export.entity'
import { defaultExportColumns } from '@/1-domain/models/export-columns'
import { GetExportPreviewQuery } from '@/2-application/export/queries/get-export-preview/get-export-preview.query'

@CommandValidator(CreateExportCommandValidator)
export class CreateExportCommand extends Command<{ id: string }> {
  constructor(public readonly data: CreateExportDto) {
    super()
  }
}
@CommandHandler(CreateExportCommand)
export class CreateExportCommandHandler implements ICommandHandler<CreateExportCommand> {
  private readonly mapper = new ExportMapper()
  constructor(
    private readonly uow: IUnitOfWork,
    private readonly queries: QueryBus,
  ) {}
  async execute(command: CreateExportCommand) {
    const reference = new Date()
    const filters = parseFilters(command.data.filters)
    const days = parseDays(command.data.excludeExportedWithinDays)
    const preview = await this.queries.execute(
      new GetExportPreviewQuery(filters, days, reference),
    )
    const id = randomUUID()
    const exportacao = Export.criar({
      id,
      filtros: filters,
      formato: 'CSV',
      competencia: preview.competencia,
      totalRegistros: preview.totalElegiveis,
      criadaEm: reference,
    })
    await this.uow.manager.getRepository(ExportEntity).save(
      this.mapper.toPersistence(exportacao, {
        colunas: command.data.columns ?? defaultExportColumns,
        excluirDias: days,
        referenciaEm: reference,
      }),
    )
    return { id }
  }
}
