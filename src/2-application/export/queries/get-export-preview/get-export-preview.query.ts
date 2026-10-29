import { IQueryHandler, QueryHandler } from '@nestjs/cqrs'
import { IUnitOfWork } from '@/3-infra/database/unit-of-work'
import { buildSelection } from '@/3-infra/database/queries/build-selection'
import { getPublishedCompetence } from '@/3-infra/database/queries/catalog.sql'
import { Filters } from '@/2-application/shared/queries/catalog-filters'
export class GetExportPreviewQuery {
  constructor(
    public readonly filters: Filters,
    public readonly days: number | null,
    public readonly reference: Date = new Date(),
  ) {}
}
@QueryHandler(GetExportPreviewQuery)
export class GetExportPreviewQueryHandler implements IQueryHandler<GetExportPreviewQuery> {
  constructor(private readonly uow: IUnitOfWork) {}
  async execute(query: GetExportPreviewQuery) {
    const competencia = await getPublishedCompetence(this.uow.manager)
    const all = buildSelection(competencia, query.filters)
    const [found] = await this.uow.manager.query(
      `SELECT count(*)::bigint AS total FROM (${all.sql}) x`,
      all.params,
    )
    const candidate =
      query.days === null
        ? null
        : buildSelection(
            competencia,
            query.filters,
            query.days,
            query.reference,
          )
    const eligible =
      candidate === null
        ? found
        : (
            await this.uow.manager.query(
              `SELECT count(*)::bigint AS total FROM (${candidate.sql}) x`,
              candidate.params,
            )
          )[0]
    return {
      totalEncontrados: Number(found.total),
      totalExportadosRecentemente: Number(found.total) - Number(eligible.total),
      totalElegiveis: Number(eligible.total),
      competencia,
      observacao:
        'Os totais podem mudar se outra exportação for concluída antes da execução.',
    }
  }
}
