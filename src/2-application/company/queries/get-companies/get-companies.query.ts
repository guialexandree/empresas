import { IQueryHandler, QueryHandler } from '@nestjs/cqrs'
import { IUnitOfWork } from '@/3-infra/database/unit-of-work'
import {
  buildCompanyListSql,
  getPublishedCompetence,
} from '@/3-infra/database/queries/catalog.sql'
import { CompanyMapper } from '@/3-infra/database/mapper/company.mapper'
import { Filters } from '@/2-application/shared/queries/catalog-filters'
export class GetCompaniesQuery {
  constructor(
    public readonly filters: Filters,
    public readonly pagina: number,
    public readonly tamanho: number,
  ) {}
}
@QueryHandler(GetCompaniesQuery)
export class GetCompaniesQueryHandler implements IQueryHandler<GetCompaniesQuery> {
  private readonly mapper = new CompanyMapper()
  constructor(private readonly uow: IUnitOfWork) {}
  async execute(query: GetCompaniesQuery) {
    const competencia = await getPublishedCompetence(this.uow.manager)
    const sql = buildCompanyListSql(competencia, query.filters)
    const [count] = await this.uow.manager.query(
      sql.count.sql,
      sql.count.params,
    )
    const rows = await this.uow.manager.query(
      `${sql.select.sql} LIMIT $${sql.select.params.length + 1} OFFSET $${sql.select.params.length + 2}`,
      [...sql.select.params, query.tamanho, (query.pagina - 1) * query.tamanho],
    )
    return {
      lista: rows.map((row: { data: Record<string, unknown> }) =>
        this.mapper.toDto(row.data),
      ),
      pagina: query.pagina,
      tamanhoPagina: query.tamanho,
      totalRegistros: Number(count.total),
    }
  }
}
