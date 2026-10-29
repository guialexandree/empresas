import { IQueryHandler, QueryHandler } from '@nestjs/cqrs'
import { ServiceUnavailableException } from '@nestjs/common'
import { IUnitOfWork } from '@/3-infra/database/unit-of-work'
import { CompanyMapper } from '@/3-infra/database/mapper/company.mapper'
import { EstablishmentMapper } from '@/3-infra/database/mapper/establishment.mapper'
import { Filters } from '@/2-application/shared/queries/catalog-filters'
import { CompanyEntity } from '@/3-infra/database/typeorm/entities/company.entity'
import { EstablishmentEntity } from '@/3-infra/database/typeorm/entities/establishment.entity'
import { applyCatalogFilters } from '@/3-infra/database/typeorm/catalog-filters'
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
    const [published] = await this.uow.manager.query(
      'SELECT competencia FROM base_publicada WHERE id=1',
    )
    if (!published?.competencia)
      throw new ServiceUnavailableException('Nenhuma competência publicada')
    const builder = this.uow.manager
      .getRepository(EstablishmentEntity)
      .createQueryBuilder('establishment')
      .innerJoin(
        CompanyEntity,
        'company',
        'company.competencia = establishment.competencia AND company.cnpj_basico = establishment.cnpj_basico',
      )
      .where('establishment.competencia = :competencia', {
        competencia: published.competencia.trim(),
      })
    applyCatalogFilters(builder, query.filters)
    const count = await builder
      .clone()
      .select('COUNT(*)', 'total')
      .getRawOne<{ total: string }>()
    const rows = await builder
      .select('establishment.cnpj', 'cnpj')
      .addSelect("to_jsonb(establishment)-'competencia'", 'establishment')
      .addSelect("to_jsonb(company)-'competencia'", 'company')
      .orderBy('establishment.cnpj')
      .limit(query.tamanho)
      .offset((query.pagina - 1) * query.tamanho)
      .getRawMany<{
        establishment: Record<string, unknown>
        company: Record<string, unknown>
      }>()
    return {
      lista: rows.map((row) => ({
        ...this.establishmentMapper.toDto(row.establishment),
        company: this.companyMapper.toDto(row.company),
      })),
      pagina: query.pagina,
      tamanhoPagina: query.tamanho,
      totalRegistros: Number(count?.total ?? 0),
    }
  }
}
