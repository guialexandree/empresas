import { IQueryHandler, QueryHandler } from '@nestjs/cqrs'
import { NotFoundException } from '@nestjs/common'
import { IUnitOfWork } from '@/3-infra/database/unit-of-work'
export class GetImportQuery {
  constructor(public readonly id: string) {}
}
@QueryHandler(GetImportQuery)
export class GetImportQueryHandler implements IQueryHandler<GetImportQuery> {
  constructor(private readonly uow: IUnitOfWork) {}
  async execute(query: GetImportQuery) {
    const [row] = await this.uow.manager.query(
      `SELECT * FROM importacoes WHERE id=$1`,
      [query.id],
    )
    if (!row) throw new NotFoundException('Importação não encontrada')
    return row
  }
}
