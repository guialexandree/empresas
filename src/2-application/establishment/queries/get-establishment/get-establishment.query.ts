import { IQueryHandler, QueryHandler } from '@nestjs/cqrs'
import { NotFoundException, ServiceUnavailableException } from '@nestjs/common'
import { IUnitOfWork } from '@/3-infra/database/unit-of-work'
import { EstablishmentMapper } from '@/3-infra/database/mapper/establishment.mapper'
import { EstablishmentEntity } from '@/3-infra/database/typeorm/entities/establishment.entity'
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
    const [published] = await this.uow.manager.query(
      'SELECT competencia FROM base_publicada WHERE id=1',
    )
    if (!published?.competencia)
      throw new ServiceUnavailableException('Nenhuma competência publicada')
    const row = await this.uow.manager
      .getRepository(EstablishmentEntity)
      .createQueryBuilder('establishment')
      .select("to_jsonb(establishment)-'competencia'", 'data')
      .where('establishment.competencia = :competencia', {
        competencia: published.competencia.trim(),
      })
      .andWhere('establishment.cnpj = :cnpj', { cnpj: query.cnpj })
      .getRawOne<{ data: Record<string, unknown> }>()
    if (!row) throw new NotFoundException('Estabelecimento não encontrado')
    return this.mapper.toDto(row.data)
  }
}
