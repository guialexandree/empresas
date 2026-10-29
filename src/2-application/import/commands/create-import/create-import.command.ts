import { Command, CommandHandler, ICommandHandler } from '@nestjs/cqrs'
import { randomUUID } from 'node:crypto'
import { IUnitOfWork } from '@/3-infra/database/unit-of-work'
import { CommandValidator } from '@/3-infra/crqs/command-validator'
import { CreateImportDto } from '@/2-application/import/commands/create-import/create-import.dto'
import { CreateImportCommandValidator } from '@/2-application/import/commands/create-import/create-import.validator'
import { Import } from '@/1-domain/entities/import/import'
import { ImportMapper } from '@/3-infra/database/mapper/import.mapper'
import { ImportEntity } from '@/3-infra/database/typeorm/entities/import.entity'

@CommandValidator(CreateImportCommandValidator)
export class CreateImportCommand extends Command<{ id: string }> {
  constructor(public readonly data: CreateImportDto) {
    super()
  }
}
@CommandHandler(CreateImportCommand)
export class CreateImportCommandHandler implements ICommandHandler<CreateImportCommand> {
  private readonly mapper = new ImportMapper()
  constructor(private readonly uow: IUnitOfWork) {}
  async execute(command: CreateImportCommand) {
    const id = randomUUID()
    const importacao = Import.criar(
      id,
      command.data.competencia,
      command.data.files,
    )
    await this.uow.manager
      .getRepository(ImportEntity)
      .save(this.mapper.toPersistence(importacao))
    return { id }
  }
}
