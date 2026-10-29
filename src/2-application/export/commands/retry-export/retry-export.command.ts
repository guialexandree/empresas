import { Command, CommandHandler, ICommandHandler } from '@nestjs/cqrs'
import { ConflictException } from '@nestjs/common'
import { IUnitOfWork } from '@/3-infra/database/unit-of-work'
import { CommandValidator } from '@/3-infra/crqs/command-validator'
import { RetryExportCommandValidator } from '@/2-application/export/commands/retry-export/retry-export.validator'

@CommandValidator(RetryExportCommandValidator)
export class RetryExportCommand extends Command<{ id: string }> {
  constructor(public readonly id: string) {
    super()
  }
}
@CommandHandler(RetryExportCommand)
export class RetryExportCommandHandler implements ICommandHandler<RetryExportCommand> {
  constructor(private readonly uow: IUnitOfWork) {}
  async execute(command: RetryExportCommand) {
    const [rows] = await this.uow.manager.query(
      `UPDATE exportacoes SET status='PENDING',cancelar=false,erro=NULL,arquivo=NULL,progresso=0,
       finalizada_em=NULL,atualizada_em=now() WHERE id=$1 AND status IN ('FAILED','CANCELLED') RETURNING id`,
      [command.id],
    )
    if (!rows.length)
      throw new ConflictException('Exportação não pode ser repetida')
    return { id: command.id }
  }
}
