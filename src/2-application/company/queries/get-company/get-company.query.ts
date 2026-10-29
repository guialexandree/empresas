import { IQueryHandler, QueryHandler } from '@nestjs/cqrs'
import { NotFoundException } from '@nestjs/common'
import { IUnitOfWork } from '@/3-infra/database/unit-of-work'
import {
  companyCte,
  getPublishedCompetence,
} from '@/3-infra/database/queries/catalog.sql'
import { CompanyMapper } from '@/3-infra/database/mapper/company.mapper'
export class GetCompanyQuery {
  constructor(public readonly cnpjBasico: string) {}
}
@QueryHandler(GetCompanyQuery)
export class GetCompanyQueryHandler implements IQueryHandler<GetCompanyQuery> {
  private readonly mapper = new CompanyMapper()
  constructor(private readonly uow: IUnitOfWork) {}
  async execute(query: GetCompanyQuery) {
    if (!/^\d{8}$/.test(query.cnpjBasico))
      throw new NotFoundException('Empresa não encontrada')
    const competencia = await getPublishedCompetence(this.uow.manager)
    const [row] = await this.uow.manager.query(
      `WITH ${companyCte} SELECT data FROM companies WHERE cnpj_basico=$2`,
      [competencia, query.cnpjBasico],
    )
    if (!row) throw new NotFoundException('Empresa não encontrada')
    return this.mapper.toDto(row.data)
  }
}
