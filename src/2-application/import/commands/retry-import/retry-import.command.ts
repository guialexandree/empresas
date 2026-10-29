import { Command, CommandHandler, ICommandHandler } from '@nestjs/cqrs'
import { ConflictException } from '@nestjs/common'
import { IUnitOfWork } from '@/3-infra/database/unit-of-work'
import { CommandValidator } from '@/3-infra/crqs/command-validator'
import { RetryImportCommandValidator } from '@/2-application/import/commands/retry-import/retry-import.validator'
@CommandValidator(RetryImportCommandValidator)
export class RetryImportCommand extends Command<{ id: string }> {
  constructor(public readonly id: string) {
    super()
  }
}
@CommandHandler(RetryImportCommand)
export class RetryImportCommandHandler implements ICommandHandler<RetryImportCommand> {
  constructor(private readonly uow: IUnitOfWork) {}
  async execute(command: RetryImportCommand) {
    const [rows] = await this.uow.manager.query(
      `UPDATE importacoes SET status='PENDING',cancelar=false,erro=NULL,iniciada_em=NULL,
      finalizada_em=NULL,atualizada_em=now()
      WHERE id=$1 AND status IN ('FAILED','CANCELLED') RETURNING id`,
      [command.id],
    )
    if (!rows.length)
      throw new ConflictException('Importação não pode ser repetida')
    return { id: command.id }
  }
}
