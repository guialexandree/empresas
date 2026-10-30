import { IQueryHandler, QueryHandler } from '@nestjs/cqrs'
import { IUnitOfWork } from '@/3-infra/database/unit-of-work'
import { PaginationQueryFilters } from '@/3-infra/interfaces/pagination-query.filters'
import { ItemExportacaoEntity } from '@/3-infra/database/typeorm/entities/item-exportacao.entity'
export class GetItensExportacaoQuery {
  constructor(
    public readonly id: string,
    public readonly filtros: PaginationQueryFilters,
  ) {}
}
@QueryHandler(GetItensExportacaoQuery)
export class GetItensExportacaoQueryHandler implements IQueryHandler<GetItensExportacaoQuery> {
  constructor(private readonly uow: IUnitOfWork) {}
  async execute(query: GetItensExportacaoQuery) {
    const rows = await this.uow.manager
      .getRepository(ItemExportacaoEntity)
      .find({
        where: { exportacaoId: query.id },
        select: { id: true, cnpj: true, exportadoEm: true },
        order: { cnpj: 'ASC' },
        take: query.filtros.tamanhoPagina,
        skip: (query.filtros.pagina - 1) * query.filtros.tamanhoPagina,
      })
    return rows.map((row) => ({
      id: row.id,
      cnpj: row.cnpj,
      exportado_em: row.exportadoEm,
    }))
  }
}
