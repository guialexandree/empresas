import { BasePublicadaEntity } from '@/3-infra/database/typeorm/entities/base-publicada.entity'
import { IQueryHandler, QueryHandler } from '@nestjs/cqrs'
import { NotFoundException, ServiceUnavailableException } from '@nestjs/common'
import { IUnitOfWork } from '@/3-infra/database/unit-of-work'
import { GetEmpresaDto } from '@/2-application/empresa/queries/get-empresa/get-empresa.dto'
import { EmpresaEntity } from '@/3-infra/database/typeorm/entities/empresa.entity'
export class GetEmpresaQuery {
  constructor(public readonly cnpjBasico: string) {}
}
@QueryHandler(GetEmpresaQuery)
export class GetEmpresaQueryHandler implements IQueryHandler<GetEmpresaQuery> {
  constructor(private readonly uow: IUnitOfWork) {}
  async execute(query: GetEmpresaQuery) {
    if (!/^\d{8}$/.test(query.cnpjBasico))
      throw new NotFoundException('Empresa não encontrada')
    const published = await this.uow.manager
      .getRepository(BasePublicadaEntity)
      .findOneBy({ id: 1 })
    if (!published?.competencia)
      throw new ServiceUnavailableException('Nenhuma competência publicada')
    const row = await this.uow.manager.getRepository(EmpresaEntity).findOneBy({
      competencia: published.competencia.trim(),
      cnpjBasico: query.cnpjBasico,
    })
    if (!row) throw new NotFoundException('Empresa não encontrada')
    return new GetEmpresaDto().mapTo(row)
  }
}
