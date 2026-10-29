import { IQueryHandler, QueryHandler } from '@nestjs/cqrs'
import { ServiceUnavailableException } from '@nestjs/common'
import { IUnitOfWork } from '@/3-infra/database/unit-of-work'
import { Filters } from '@/2-application/shared/queries/catalog-filters'
import { CompanyEntity } from '@/3-infra/database/typeorm/entities/company.entity'
import { EstablishmentEntity } from '@/3-infra/database/typeorm/entities/establishment.entity'
import { applyCatalogFilters } from '@/3-infra/database/typeorm/catalog-filters'
import { ExportStatus } from '@/1-domain/models/export-status.enum'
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
    const [published] = await this.uow.manager.query(
      'SELECT competencia FROM base_publicada WHERE id=1',
    )
    if (!published?.competencia)
      throw new ServiceUnavailableException('Nenhuma competência publicada')
    const competencia = published.competencia.trim()
    const builder = this.uow.manager
      .getRepository(EstablishmentEntity)
      .createQueryBuilder('establishment')
      .innerJoin(
        CompanyEntity,
        'company',
        'company.competencia = establishment.competencia AND company.cnpj_basico = establishment.cnpj_basico',
      )
      .where('establishment.competencia = :competencia', { competencia })
    applyCatalogFilters(builder, query.filters)
    const found = await builder
      .clone()
      .select('COUNT(*)', 'total')
      .getRawOne<{ total: string }>()
    if (query.days !== null)
      builder.andWhere(
        `NOT EXISTS (
          SELECT 1 FROM exportacao_itens item
          JOIN exportacoes job ON job.id = item.exportacao_id
          WHERE item.cnpj = establishment.cnpj
            AND job.status = :completed
            AND item.exportado_em >= :reference::timestamptz - (:days::int * interval '1 day')
            AND item.exportado_em <= :reference::timestamptz
        )`,
        {
          completed: ExportStatus.COMPLETED,
          reference: query.reference.toISOString(),
          days: query.days,
        },
      )
    const eligible =
      query.days === null
        ? found
        : await builder
            .select('COUNT(*)', 'total')
            .getRawOne<{ total: string }>()
    return {
      totalEncontrados: Number(found?.total ?? 0),
      totalExportadosRecentemente:
        Number(found?.total ?? 0) - Number(eligible?.total ?? 0),
      totalElegiveis: Number(eligible?.total ?? 0),
      competencia,
      observacao:
        'Os totais podem mudar se outra exportação for concluída antes da execução.',
    }
  }
}
