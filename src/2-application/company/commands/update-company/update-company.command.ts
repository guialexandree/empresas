import { Command, CommandHandler, ICommandHandler } from '@nestjs/cqrs'
import { CompanyMapper } from '@/3-infra/database/mapper/company.mapper'
import { IUnitOfWork } from '@/3-infra/database/unit-of-work'
import { CommandValidator } from '@/3-infra/crqs/command-validator'
import { UpdateCompanyDto } from '@/2-application/company/commands/create-company/create-company.dto'
import { UpdateCompanyCommandValidator } from '@/2-application/company/commands/update-company/update-company.validator'
import {
  companyCte,
  getPublishedCompetence,
} from '@/3-infra/database/queries/catalog.sql'

@CommandValidator(UpdateCompanyCommandValidator)
export class UpdateCompanyCommand extends Command<{ cnpjBasico: string }> {
  constructor(
    public readonly cnpjBasico: string,
    public readonly data: UpdateCompanyDto,
  ) {
    super()
  }
}
@CommandHandler(UpdateCompanyCommand)
export class UpdateCompanyCommandHandler implements ICommandHandler<UpdateCompanyCommand> {
  private readonly mapper = new CompanyMapper()
  constructor(private readonly uow: IUnitOfWork) {}
  async execute(command: UpdateCompanyCommand) {
    const competencia = await getPublishedCompetence(this.uow.manager)
    const [row] = await this.uow.manager.query(
      `WITH ${companyCte} SELECT data FROM companies WHERE cnpj_basico=$2`,
      [competencia, command.cnpjBasico],
    )
    const current = this.mapper.toDomain(row.data)
    current.alterarDados(command.data)
    await this.uow.manager.query(
      `INSERT INTO empresa_local(cnpj_basico,dados) VALUES ($1,$2)
      ON CONFLICT(cnpj_basico) DO UPDATE SET dados=empresa_local.dados || EXCLUDED.dados, atualizada_em=now()`,
      [
        current.id,
        this.mapper.toPersistencePatch(current, Object.keys(command.data)),
      ],
    )
    return { cnpjBasico: current.id! }
  }
}
