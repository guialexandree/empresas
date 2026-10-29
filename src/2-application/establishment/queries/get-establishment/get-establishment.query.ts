import { IQueryHandler, QueryHandler } from '@nestjs/cqrs'
import { NotFoundException } from '@nestjs/common'
import { IUnitOfWork } from '@/3-infra/database/unit-of-work'
import {
  establishmentCte,
  getPublishedCompetence,
} from '@/3-infra/database/queries/catalog.sql'
import { EstablishmentMapper } from '@/3-infra/database/mapper/establishment.mapper'
export class GetEstablishmentQuery {
  constructor(public readonly cnpj: string) {}
}
@QueryHandler(GetEstablishmentQuery)
export class GetEstablishmentQueryHandler implements IQueryHandler<GetEstablishmentQuery> {
  private readonly mapper = new EstablishmentMapper()
  constructor(private readonly uow: IUnitOfWork) {}
  async execute(query: GetEstablishmentQuery) {
    if (!/^\d{14}$/.test(query.cnpj))
      throw new NotFoundException('Estabelecimento não encontrado')
    const competencia = await getPublishedCompetence(this.uow.manager)
    const [row] = await this.uow.manager.query(
      `WITH ${establishmentCte} SELECT data FROM establishments WHERE cnpj=$2`,
      [competencia, query.cnpj],
    )
    if (!row) throw new NotFoundException('Estabelecimento não encontrado')
    return this.mapper.toDto(row.data)
  }
}
