import { Command, CommandHandler, ICommandHandler } from '@nestjs/cqrs'
import { IUnitOfWork } from '@/3-infra/database/unit-of-work'
import { CommandValidator } from '@/3-infra/crqs/command-validator'
import { RollbackImportCommandValidator } from '@/2-application/import/commands/rollback-import/rollback-import.validator'
@CommandValidator(RollbackImportCommandValidator)
export class RollbackImportCommand extends Command<{ competencia: string }> {
  constructor(public readonly competencia: string) {
    super()
  }
}
@CommandHandler(RollbackImportCommand)
export class RollbackImportCommandHandler implements ICommandHandler<RollbackImportCommand> {
  constructor(private readonly uow: IUnitOfWork) {}
  async execute(command: RollbackImportCommand) {
    await this.uow.transaction(async (tx) => {
      await tx.manager.query(
        `UPDATE base_publicada SET competencia=$1,publicada_em=now() WHERE id=1`,
        [command.competencia],
      )
    })
    return { competencia: command.competencia }
  }
}
