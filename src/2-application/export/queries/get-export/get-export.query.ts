import { NotFoundException } from '@nestjs/common'
import { IQueryHandler, QueryHandler } from '@nestjs/cqrs'
import { IUnitOfWork } from '@/3-infra/database/unit-of-work'
export class GetExportQuery {
  constructor(public readonly id: string) {}
}
@QueryHandler(GetExportQuery)
export class GetExportQueryHandler implements IQueryHandler<GetExportQuery> {
  constructor(private readonly uow: IUnitOfWork) {}
  async execute(query: GetExportQuery) {
    const [row] = await this.uow.manager.query(
      `SELECT id,status,filtros,formato,colunas,competencia,total_registros,progresso,
      arquivo IS NOT NULL AND status='COMPLETED' AS arquivo_disponivel,criada_em,iniciada_em,finalizada_em,erro
      FROM exportacoes WHERE id=$1`,
      [query.id],
    )
    if (!row) throw new NotFoundException('Exportação não encontrada')
    return row
  }
}
