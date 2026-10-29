import { BadRequestException } from '@nestjs/common'
import { IQueryHandler, QueryHandler } from '@nestjs/cqrs'
import { IUnitOfWork } from '@/3-infra/database/unit-of-work'

export class GetCnpjExportHistoryQuery {
  constructor(
    public readonly cnpj: string,
    public readonly pagina: number,
    public readonly tamanhoPagina: number,
  ) {}
}
@QueryHandler(GetCnpjExportHistoryQuery)
export class GetCnpjExportHistoryQueryHandler implements IQueryHandler<GetCnpjExportHistoryQuery> {
  constructor(private readonly uow: IUnitOfWork) {}
  async execute(query: GetCnpjExportHistoryQuery) {
    if (!/^\d{14}$/.test(query.cnpj))
      throw new BadRequestException('CNPJ inválido')
    const [count] = await this.uow.manager.query(
      `SELECT count(*)::bigint AS total FROM exportacao_itens ei
      JOIN exportacoes ex ON ex.id=ei.exportacao_id WHERE ei.cnpj=$1 AND ex.status='COMPLETED'`,
      [query.cnpj],
    )
    const lista = await this.uow.manager.query(
      `SELECT ei.exportacao_id AS "exportacaoId",ei.cnpj,ei.exportado_em AS "exportadoEm",
      ex.competencia,ex.formato FROM exportacao_itens ei JOIN exportacoes ex ON ex.id=ei.exportacao_id
      WHERE ei.cnpj=$1 AND ex.status='COMPLETED' ORDER BY ei.exportado_em DESC,ei.exportacao_id
      LIMIT $2 OFFSET $3`,
      [
        query.cnpj,
        query.tamanhoPagina,
        (query.pagina - 1) * query.tamanhoPagina,
      ],
    )
    return {
      lista,
      pagina: query.pagina,
      tamanhoPagina: query.tamanhoPagina,
      totalRegistros: Number(count.total),
    }
  }
}
