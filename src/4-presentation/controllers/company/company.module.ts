import { Module } from '@nestjs/common'
import { CompanyController } from '@/4-presentation/controllers/company/company.controller'
import { GetCompanyQueryHandler } from '@/2-application/company/queries/get-company/get-company.query'
import { GetCompaniesQueryHandler } from '@/2-application/company/queries/get-companies/get-companies.query'

@Module({
  controllers: [CompanyController],
  providers: [
    GetCompanyQueryHandler,
    GetCompaniesQueryHandler,
  ],
})
export class CompanyModule {}
