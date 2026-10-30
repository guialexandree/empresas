import { BasePublicadaEntity } from '@/3-infra/database/typeorm/entities/base-publicada.entity'
import { IQueryHandler, QueryHandler } from '@nestjs/cqrs'
import { NotFoundException, ServiceUnavailableException } from '@nestjs/common'
import { IUnitOfWork } from '@/3-infra/database/unit-of-work'
import { GetEstabelecimentoDto } from '@/2-application/estabelecimento/queries/get-estabelecimento/get-estabelecimento.dto'
import { EstabelecimentoEntity } from '@/3-infra/database/typeorm/entities/estabelecimento.entity'
export class GetEstabelecimentoQuery {
  constructor(public readonly cnpj: string) {}
}
@QueryHandler(GetEstabelecimentoQuery)
export class GetEstabelecimentoQueryHandler implements IQueryHandler<GetEstabelecimentoQuery> {
  constructor(private readonly uow: IUnitOfWork) {}
  async execute(query: GetEstabelecimentoQuery) {
    if (!/^\d{14}$/.test(query.cnpj))
      throw new NotFoundException('Estabelecimento não encontrado')
    const published = await this.uow.manager
      .getRepository(BasePublicadaEntity)
      .findOneBy({ id: 1 })
    if (!published?.competencia)
      throw new ServiceUnavailableException('Nenhuma competência publicada')
    const row = await this.uow.manager
      .getRepository(EstabelecimentoEntity)
      .findOneBy({
        competencia: published.competencia.trim(),
        cnpj: query.cnpj,
      })
    if (!row) throw new NotFoundException('Estabelecimento não encontrado')
    return new GetEstabelecimentoDto().mapTo(row)
  }
}
