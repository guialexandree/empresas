import { Module } from '@nestjs/common'
import { CompanyController } from '@/4-presentation/controllers/company/company.controller'
import { CreateCompanyCommandHandler } from '@/2-application/company/commands/create-company/create-company.command'
import { CreateCompanyCommandValidator } from '@/2-application/company/commands/create-company/create-company.validator'
import { UpdateCompanyCommandHandler } from '@/2-application/company/commands/update-company/update-company.command'
import { UpdateCompanyCommandValidator } from '@/2-application/company/commands/update-company/update-company.validator'
import { GetCompanyQueryHandler } from '@/2-application/company/queries/get-company/get-company.query'
import { GetCompaniesQueryHandler } from '@/2-application/company/queries/get-companies/get-companies.query'

@Module({
  controllers: [CompanyController],
  providers: [
    CreateCompanyCommandHandler,
    CreateCompanyCommandValidator,
    UpdateCompanyCommandHandler,
    UpdateCompanyCommandValidator,
    GetCompanyQueryHandler,
    GetCompaniesQueryHandler,
  ],
})
export class CompanyModule {}
