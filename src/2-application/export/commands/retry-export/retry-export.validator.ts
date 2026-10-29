import { Injectable } from '@nestjs/common'
import { CommandValidatorBase } from '@/2-application/validators'
import { IUnitOfWork } from '@/3-infra/database/unit-of-work'
import { RetryExportCommand } from '@/2-application/export/commands/retry-export/retry-export.command'

@Injectable()
export class RetryExportCommandValidator extends CommandValidatorBase<RetryExportCommand> {
  constructor(private readonly uow: IUnitOfWork) {
    super()
    this.string('id', (command) => command.id)
      .notEmpty()
      .mustExistAsync(
        (id) => this.canRetry(id!),
        'Exportação não pode ser repetida.',
      )
  }
  private async canRetry(id: string) {
    const rows = await this.uow.manager.query(
      `SELECT 1 FROM exportacoes WHERE id=$1 AND status IN ('FAILED','CANCELLED')`,
      [id],
    )
    return !!rows.length
  }
}
