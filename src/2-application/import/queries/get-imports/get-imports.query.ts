import { IQueryHandler, QueryHandler } from '@nestjs/cqrs'
import { IUnitOfWork } from '@/3-infra/database/unit-of-work'
export class GetImportsQuery {}
@QueryHandler(GetImportsQuery)
export class GetImportsQueryHandler implements IQueryHandler<GetImportsQuery> {
  constructor(private readonly uow: IUnitOfWork) {}
  execute() {
    return this.uow.manager.query(
      `SELECT id,competencia,status,progresso,total_empresas,total_estabelecimentos,erro,criada_em,iniciada_em,finalizada_em FROM importacoes ORDER BY criada_em DESC LIMIT 100`,
    )
  }
}
