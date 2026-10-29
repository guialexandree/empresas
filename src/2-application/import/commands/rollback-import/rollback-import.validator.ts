import { Injectable } from '@nestjs/common'
import { CommandValidatorBase } from '@/2-application/validators'
import { IUnitOfWork } from '@/3-infra/database/unit-of-work'
import { RollbackImportCommand } from '@/2-application/import/commands/rollback-import/rollback-import.command'

@Injectable()
export class RollbackImportCommandValidator extends CommandValidatorBase<RollbackImportCommand> {
  constructor(private readonly uow: IUnitOfWork) {
    super()
    this.string('competencia', (command) => command.competencia)
      .notEmpty()
      .mustExistAsync(
        (competencia) => this.isAvailable(competencia!),
        'Competência não está disponível.',
      )
  }
  private async isAvailable(competencia: string) {
    if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(competencia)) return false
    const rows = await this.uow.manager.query(
      `SELECT 1 FROM importacoes WHERE competencia=$1 AND status='COMPLETED' LIMIT 1`,
      [competencia],
    )
    return !!rows.length
  }
}
