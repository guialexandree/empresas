import { Injectable } from '@nestjs/common'
import { CommandValidatorBase } from '@/2-application/validators'
import { ICommandValidator } from '@/3-infra/crqs/command-validator'
import { IUnitOfWork } from '@/3-infra/database/unit-of-work'
import { getPublishedCompetence } from '@/3-infra/database/queries/catalog.sql'
import { CreateEstablishmentCommand } from '@/2-application/establishment/commands/create-establishment/create-establishment.command'

@Injectable()
export class CreateEstablishmentCommandValidator
  extends CommandValidatorBase<CreateEstablishmentCommand>
  implements ICommandValidator<CreateEstablishmentCommand>
{
  constructor(private readonly uow: IUnitOfWork) {
    super()
    this.string('cnpjBasico', (command) => command.data.cnpjBasico)
      .notEmpty()
      .mustExistAsync(
        (id) => this.companyExists(id!),
        'Empresa não encontrada.',
      )
    this.string('cnpj', (command) => command.data.cnpj)
      .notEmpty()
      .mustAsync(
        (id) => this.establishmentNotExists(id!),
        'Estabelecimento já existe.',
      )
  }
  private async companyExists(id: string): Promise<boolean> {
    const base = await getPublishedCompetence(this.uow.manager)
    const rows = await this.uow.manager.query(
      `SELECT 1 FROM empresas WHERE competencia=$1 AND cnpj_basico=$2
      UNION ALL SELECT 1 FROM empresa_local WHERE cnpj_basico=$2 LIMIT 1`,
      [base, id],
    )
    return !!rows.length
  }
  private async establishmentNotExists(id: string): Promise<boolean> {
    const base = await getPublishedCompetence(this.uow.manager)
    const rows = await this.uow.manager.query(
      `SELECT 1 FROM estabelecimentos WHERE competencia=$1 AND cnpj=$2
      UNION ALL SELECT 1 FROM estabelecimento_local WHERE cnpj=$2 LIMIT 1`,
      [base, id],
    )
    return !rows.length
  }
}
