import { Command, CommandHandler, ICommandHandler } from '@nestjs/cqrs'
import { Company } from '@/1-domain/entities/company/company'
import { CompanyMapper } from '@/3-infra/database/mapper/company.mapper'
import { IUnitOfWork } from '@/3-infra/database/unit-of-work'
import { CommandValidator } from '@/3-infra/crqs/command-validator'
import { CreateCompanyDto } from '@/2-application/company/commands/create-company/create-company.dto'
import { CreateCompanyCommandValidator } from '@/2-application/company/commands/create-company/create-company.validator'
import { CompanyLocalEntity } from '@/3-infra/database/typeorm/entities/company-local.entity'

@CommandValidator(CreateCompanyCommandValidator)
export class CreateCompanyCommand extends Command<{ cnpjBasico: string }> {
  constructor(public readonly data: CreateCompanyDto) {
    super()
  }
}
@CommandHandler(CreateCompanyCommand)
export class CreateCompanyCommandHandler implements ICommandHandler<CreateCompanyCommand> {
  private readonly mapper = new CompanyMapper()
  constructor(private readonly uow: IUnitOfWork) {}
  async execute(command: CreateCompanyCommand) {
    const company = Company.criar(command.data)
    await this.uow.manager.getRepository(CompanyLocalEntity).save({
      cnpjBasico: company.id!,
      dados: this.mapper.toPersistence(company),
    })
    return { cnpjBasico: company.id! }
  }
}
