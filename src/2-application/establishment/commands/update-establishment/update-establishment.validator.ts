import { Injectable } from '@nestjs/common'
import { CommandValidatorBase } from '@/2-application/validators'
import { ICommandValidator } from '@/3-infra/crqs/command-validator'
import { IUnitOfWork } from '@/3-infra/database/unit-of-work'
import { getPublishedCompetence } from '@/3-infra/database/queries/catalog.sql'
import { UpdateEstablishmentCommand } from '@/2-application/establishment/commands/update-establishment/update-establishment.command'

@Injectable()
export class UpdateEstablishmentCommandValidator
  extends CommandValidatorBase<UpdateEstablishmentCommand>
  implements ICommandValidator<UpdateEstablishmentCommand>
{
  constructor(private readonly uow: IUnitOfWork) {
    super()
    this.string('cnpj', (command) => command.cnpj)
      .notEmpty()
      .mustExistAsync(
        (cnpj) => this.exists(cnpj!),
        'Estabelecimento não encontrado.',
      )
  }
  private async exists(cnpj: string): Promise<boolean> {
    if (!/^\d{14}$/.test(cnpj)) return false
    const base = await getPublishedCompetence(this.uow.manager)
    const rows = await this.uow.manager.query(
      `SELECT 1 FROM estabelecimentos WHERE competencia=$1 AND cnpj=$2
      UNION ALL SELECT 1 FROM estabelecimento_local WHERE cnpj=$2 LIMIT 1`,
      [base, cnpj],
    )
    return !!rows.length
  }
}
