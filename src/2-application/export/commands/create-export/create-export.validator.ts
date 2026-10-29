import { BadRequestException, Injectable } from '@nestjs/common'
import { ICommandValidator } from '@/3-infra/crqs/command-validator'
import {
  parseDays,
  parseFilters,
} from '@/2-application/shared/queries/catalog-filters'
import { CreateExportCommand } from '@/2-application/export/commands/create-export/create-export.command'
import { exportColumns } from '@/1-domain/models/export-columns'

@Injectable()
export class CreateExportCommandValidator implements ICommandValidator<CreateExportCommand> {
  validate(command: CreateExportCommand) {
    parseFilters(command.data.filters)
    parseDays(command.data.excludeExportedWithinDays)
    const columns = command.data.columns
    if (
      columns &&
      (!columns.length ||
        new Set(columns).size !== columns.length ||
        columns.some((c) => !new Set<string>(exportColumns).has(c)))
    )
      throw new BadRequestException('Colunas inválidas')
  }
}
