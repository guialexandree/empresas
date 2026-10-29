import { Injectable } from '@nestjs/common'
import { CommandValidatorBase } from '@/2-application/validators'
import { ICommandValidator } from '@/3-infra/crqs/command-validator'
import { IUnitOfWork } from '@/3-infra/database/unit-of-work'
import { getPublishedCompetence } from '@/3-infra/database/queries/catalog.sql'
import { UpdateCompanyCommand } from '@/2-application/company/commands/update-company/update-company.command'

@Injectable()
export class UpdateCompanyCommandValidator
  extends CommandValidatorBase<UpdateCompanyCommand>
  implements ICommandValidator<UpdateCompanyCommand>
{
  constructor(private readonly uow: IUnitOfWork) {
    super()
    this.string('cnpjBasico', (command) => command.cnpjBasico)
      .notEmpty()
      .mustExistAsync(
        (cnpjBasico) => this.exists(cnpjBasico!),
        'Empresa não encontrada.',
      )
  }
  private async exists(cnpjBasico: string): Promise<boolean> {
    if (!/^\d{8}$/.test(cnpjBasico)) return false
    const base = await getPublishedCompetence(this.uow.manager)
    const rows = await this.uow.manager.query(
      `SELECT 1 FROM empresas WHERE competencia=$1 AND cnpj_basico=$2
      UNION ALL SELECT 1 FROM empresa_local WHERE cnpj_basico=$2 LIMIT 1`,
      [base, cnpjBasico],
    )
    return !!rows.length
  }
}
