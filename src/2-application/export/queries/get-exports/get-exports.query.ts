import { IQueryHandler, QueryHandler } from '@nestjs/cqrs'
import { IUnitOfWork } from '@/3-infra/database/unit-of-work'
export class GetExportsQuery {}
@QueryHandler(GetExportsQuery)
export class GetExportsQueryHandler implements IQueryHandler<GetExportsQuery> {
  constructor(private readonly uow: IUnitOfWork) {}
  execute() {
    return this.uow.manager
      .query(`SELECT id,status,filtros,formato,colunas,competencia,total_registros,progresso,
      arquivo IS NOT NULL AND status='COMPLETED' AS arquivo_disponivel,criada_em,iniciada_em,finalizada_em,erro
      FROM exportacoes ORDER BY criada_em DESC LIMIT 100`)
  }
}
