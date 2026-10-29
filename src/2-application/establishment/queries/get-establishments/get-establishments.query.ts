import { IQueryHandler, QueryHandler } from '@nestjs/cqrs'
import { IUnitOfWork } from '@/3-infra/database/unit-of-work'
import { getPublishedCompetence } from '@/3-infra/database/queries/catalog.sql'
import { buildSelection } from '@/3-infra/database/queries/build-selection'
import { CompanyMapper } from '@/3-infra/database/mapper/company.mapper'
import { EstablishmentMapper } from '@/3-infra/database/mapper/establishment.mapper'
import { Filters } from '@/2-application/shared/queries/catalog-filters'
export class GetEstablishmentsQuery {
  constructor(
    public readonly filters: Filters,
    public readonly pagina: number,
    public readonly tamanho: number,
  ) {}
}
@QueryHandler(GetEstablishmentsQuery)
export class GetEstablishmentsQueryHandler implements IQueryHandler<GetEstablishmentsQuery> {
  private readonly companyMapper = new CompanyMapper()
  private readonly establishmentMapper = new EstablishmentMapper()
  constructor(private readonly uow: IUnitOfWork) {}
  async execute(query: GetEstablishmentsQuery) {
    const competencia = await getPublishedCompetence(this.uow.manager)
    const sql = buildSelection(competencia, query.filters)
    const [count] = await this.uow.manager.query(
      `SELECT count(*)::bigint AS total FROM (${sql.sql}) x`,
      sql.params,
    )
    const rows = await this.uow.manager.query(
      `${sql.sql} ORDER BY s.cnpj LIMIT $${sql.params.length + 1} OFFSET $${sql.params.length + 2}`,
      [...sql.params, query.tamanho, (query.pagina - 1) * query.tamanho],
    )
    return {
      lista: rows.map(
        (row: {
          establishment: Record<string, unknown>
          company: Record<string, unknown>
        }) => ({
          ...this.establishmentMapper.toDto(row.establishment),
          company: this.companyMapper.toDto(row.company),
        }),
      ),
      pagina: query.pagina,
      tamanhoPagina: query.tamanho,
      totalRegistros: Number(count.total),
    }
  }
}
