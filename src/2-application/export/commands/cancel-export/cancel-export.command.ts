import { Command, CommandHandler, ICommandHandler } from '@nestjs/cqrs'
import { ConflictException } from '@nestjs/common'
import { IUnitOfWork } from '@/3-infra/database/unit-of-work'
import { CommandValidator } from '@/3-infra/crqs/command-validator'
import { CancelExportCommandValidator } from '@/2-application/export/commands/cancel-export/cancel-export.validator'
@CommandValidator(CancelExportCommandValidator)
export class CancelExportCommand extends Command<{ id: string }> {
  constructor(public readonly id: string) {
    super()
  }
}
@CommandHandler(CancelExportCommand)
export class CancelExportCommandHandler implements ICommandHandler<CancelExportCommand> {
  constructor(private readonly uow: IUnitOfWork) {}
  async execute(command: CancelExportCommand) {
    const [rows] = await this.uow.manager.query(
      `UPDATE exportacoes SET cancelar=true,
      finalizada_em=CASE WHEN status='PENDING' THEN now() ELSE finalizada_em END,
      status=CASE WHEN status='PENDING' THEN 'CANCELLED' ELSE status END,atualizada_em=now()
      WHERE id=$1 AND status IN ('PENDING','PROCESSING') RETURNING id`,
      [command.id],
    )
    if (!rows.length)
      throw new ConflictException('Exportação não pode ser cancelada')
    return { id: command.id }
  }
}
