import { IQueryHandler, QueryHandler } from '@nestjs/cqrs'
import { ServiceUnavailableException } from '@nestjs/common'
import { IUnitOfWork } from '@/3-infra/database/unit-of-work'
import { CompanyMapper } from '@/3-infra/database/mapper/company.mapper'
import { Filters } from '@/2-application/shared/queries/catalog-filters'
import { CompanyEntity } from '@/3-infra/database/typeorm/entities/company.entity'
import { EstablishmentEntity } from '@/3-infra/database/typeorm/entities/establishment.entity'
import { applyCatalogFilters } from '@/3-infra/database/typeorm/catalog-filters'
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
    const [published] = await this.uow.manager.query(
      'SELECT competencia FROM base_publicada WHERE id=1',
    )
    if (!published?.competencia)
      throw new ServiceUnavailableException('Nenhuma competência publicada')
    const filters = query.filters
    const builder = this.uow.manager
      .getRepository(CompanyEntity)
      .createQueryBuilder('company')
      .where('company.competencia = :competencia', {
        competencia: published.competencia.trim(),
      })
    if (
      filters.cnpj ||
      filters.nomeFantasia ||
      filters.uf ||
      filters.municipio ||
      filters.situacaoCadastral ||
      filters.cnaeFiscalPrincipal ||
      filters.identificadorMatrizFilial ||
      filters.dataAberturaInicial ||
      filters.dataAberturaFinal ||
      filters.possuiTelefone !== undefined ||
      filters.possuiEmail !== undefined
    )
      builder.innerJoin(
        EstablishmentEntity,
        'establishment',
        'establishment.competencia = company.competencia AND establishment.cnpj_basico = company.cnpj_basico',
      )
    applyCatalogFilters(builder, filters)
    const count = await builder
      .clone()
      .select('COUNT(DISTINCT company.cnpj_basico)', 'total')
      .getRawOne<{ total: string }>()
    const rows = await builder
      .select("to_jsonb(company)-'competencia'", 'data')
      .distinctOn(['company.cnpj_basico'])
      .orderBy('company.cnpj_basico')
      .limit(query.tamanho)
      .offset((query.pagina - 1) * query.tamanho)
      .getRawMany<{ data: Record<string, unknown> }>()
    return {
      lista: rows.map((row) => this.mapper.toDto(row.data)),
      pagina: query.pagina,
      tamanhoPagina: query.tamanho,
      totalRegistros: Number(count?.total ?? 0),
    }
  }
}
