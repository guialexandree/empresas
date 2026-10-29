import { Injectable } from '@nestjs/common'
import { CommandValidatorBase } from '@/2-application/validators'
import { IUnitOfWork } from '@/3-infra/database/unit-of-work'
import { RetryImportCommand } from '@/2-application/import/commands/retry-import/retry-import.command'

@Injectable()
export class RetryImportCommandValidator extends CommandValidatorBase<RetryImportCommand> {
  constructor(private readonly uow: IUnitOfWork) {
    super()
    this.string('id', (command) => command.id)
      .notEmpty()
      .mustExistAsync(
        (id) => this.canRetry(id!),
        'Importação não pode ser repetida.',
      )
  }
  private async canRetry(id: string) {
    const rows = await this.uow.manager.query(
      `SELECT 1 FROM importacoes WHERE id=$1 AND status IN ('FAILED','CANCELLED')`,
      [id],
    )
    return !!rows.length
  }
}
