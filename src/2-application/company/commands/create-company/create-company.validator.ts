import { Injectable } from '@nestjs/common'
import { CommandValidatorBase } from '@/2-application/validators'
import { ICommandValidator } from '@/3-infra/crqs/command-validator'
import { IUnitOfWork } from '@/3-infra/database/unit-of-work'
import { getPublishedCompetence } from '@/3-infra/database/queries/catalog.sql'
import { CreateCompanyCommand } from '@/2-application/company/commands/create-company/create-company.command'

@Injectable()
export class CreateCompanyCommandValidator
  extends CommandValidatorBase<CreateCompanyCommand>
  implements ICommandValidator<CreateCompanyCommand>
{
  constructor(private readonly uow: IUnitOfWork) {
    super()
    this.string('cnpjBasico', (command) => command.data.cnpjBasico)
      .notEmpty()
      .mustAsync(
        (cnpjBasico) => this.notExists(cnpjBasico!),
        'Empresa já existe.',
      )
    this.string('razaoSocial', (command) => command.data.razaoSocial).notEmpty()
  }
  private async notExists(cnpjBasico: string): Promise<boolean> {
    const base = await getPublishedCompetence(this.uow.manager)
    const rows = await this.uow.manager.query(
      `SELECT 1 FROM empresas WHERE competencia=$1 AND cnpj_basico=$2
      UNION ALL SELECT 1 FROM empresa_local WHERE cnpj_basico=$2 LIMIT 1`,
      [base, cnpjBasico],
    )
    return !rows.length
  }
}
