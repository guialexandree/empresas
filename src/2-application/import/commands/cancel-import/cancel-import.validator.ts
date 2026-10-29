import { Injectable } from '@nestjs/common'
import { CommandValidatorBase } from '@/2-application/validators'
import { IUnitOfWork } from '@/3-infra/database/unit-of-work'
import { CancelImportCommand } from '@/2-application/import/commands/cancel-import/cancel-import.command'

@Injectable()
export class CancelImportCommandValidator extends CommandValidatorBase<CancelImportCommand> {
  constructor(private readonly uow: IUnitOfWork) {
    super()
    this.string('id', (command) => command.id)
      .notEmpty()
      .mustExistAsync(
        (id) => this.canCancel(id!),
        'Importação não pode ser cancelada.',
      )
  }
  private async canCancel(id: string) {
    const rows = await this.uow.manager.query(
      `SELECT 1 FROM importacoes WHERE id=$1 AND status IN ('PENDING','PROCESSING')`,
      [id],
    )
    return !!rows.length
  }
}
