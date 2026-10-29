import { IQueryHandler, QueryHandler } from '@nestjs/cqrs'
import { NotFoundException, ServiceUnavailableException } from '@nestjs/common'
import { IUnitOfWork } from '@/3-infra/database/unit-of-work'
import { CompanyMapper } from '@/3-infra/database/mapper/company.mapper'
import { CompanyEntity } from '@/3-infra/database/typeorm/entities/company.entity'
export class GetCompanyQuery {
  constructor(public readonly cnpjBasico: string) {}
}
@QueryHandler(GetCompanyQuery)
export class GetCompanyQueryHandler implements IQueryHandler<GetCompanyQuery> {
  private readonly mapper = new CompanyMapper()
  constructor(private readonly uow: IUnitOfWork) {}
  async execute(query: GetCompanyQuery) {
    if (!/^\d{8}$/.test(query.cnpjBasico))
      throw new NotFoundException('Empresa não encontrada')
    const [published] = await this.uow.manager.query(
      'SELECT competencia FROM base_publicada WHERE id=1',
    )
    if (!published?.competencia)
      throw new ServiceUnavailableException('Nenhuma competência publicada')
    const row = await this.uow.manager
      .getRepository(CompanyEntity)
      .createQueryBuilder('company')
      .select("to_jsonb(company)-'competencia'", 'data')
      .where('company.competencia = :competencia', {
        competencia: published.competencia.trim(),
      })
      .andWhere('company.cnpj_basico = :cnpjBasico', {
        cnpjBasico: query.cnpjBasico,
      })
      .getRawOne<{ data: Record<string, unknown> }>()
    if (!row) throw new NotFoundException('Empresa não encontrada')
    return this.mapper.toDto(row.data)
  }
}
