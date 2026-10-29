import { Injectable } from '@nestjs/common'
import { CommandValidatorBase } from '@/2-application/validators'
import { IUnitOfWork } from '@/3-infra/database/unit-of-work'
import { CancelExportCommand } from '@/2-application/export/commands/cancel-export/cancel-export.command'

@Injectable()
export class CancelExportCommandValidator extends CommandValidatorBase<CancelExportCommand> {
  constructor(private readonly uow: IUnitOfWork) {
    super()
    this.string('id', (command) => command.id)
      .notEmpty()
      .mustExistAsync(
        (id) => this.canCancel(id!),
        'Exportação não pode ser cancelada.',
      )
  }
  private async canCancel(id: string) {
    const rows = await this.uow.manager.query(
      `SELECT 1 FROM exportacoes WHERE id=$1 AND status IN ('PENDING','PROCESSING')`,
      [id],
    )
    return !!rows.length
  }
}
