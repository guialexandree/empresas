import { IQueryHandler, QueryHandler } from '@nestjs/cqrs'
import { IUnitOfWork } from '@/3-infra/database/unit-of-work'
export class GetExportItemsQuery {
  constructor(
    public readonly id: string,
    public readonly pagina: number,
    public readonly tamanho: number,
  ) {}
}
@QueryHandler(GetExportItemsQuery)
export class GetExportItemsQueryHandler implements IQueryHandler<GetExportItemsQuery> {
  constructor(private readonly uow: IUnitOfWork) {}
  execute(query: GetExportItemsQuery) {
    return this.uow.manager.query(
      `SELECT id,cnpj,exportado_em FROM exportacao_itens
      WHERE exportacao_id=$1 ORDER BY cnpj LIMIT $2 OFFSET $3`,
      [query.id, query.tamanho, (query.pagina - 1) * query.tamanho],
    )
  }
}
