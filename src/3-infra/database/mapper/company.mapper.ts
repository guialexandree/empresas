import { Company } from '@/1-domain/entities/company/company'
import { CompanyProps } from '@/1-domain/models/company.model'
import { snake, toSnake, toCamel } from '@/3-infra/database/mapper/mapper-utils'

export class CompanyMapper {
  toDomain(data: Record<string, unknown>): Company {
    return Company.restaurar(toCamel(data) as unknown as CompanyProps)
  }
  toPersistence(company: Company): Record<string, unknown> {
    return toSnake({
      cnpjBasico: company.id,
      razaoSocial: company.razaoSocial,
      naturezaJuridica: company.naturezaJuridica,
      qualificacaoResponsavel: company.qualificacaoResponsavel,
      capitalSocial: company.capitalSocial,
      porte: company.porte,
      enteFederativoResponsavel: company.enteFederativoResponsavel,
    })
  }
  toPersistencePatch(
    company: Company,
    keys: string[],
  ): Record<string, unknown> {
    const data = this.toPersistence(company)
    return Object.fromEntries(keys.map((key) => [snake(key), data[snake(key)]]))
  }
  toDto(data: Record<string, unknown>): Record<string, unknown> {
    return toCamel(data)
  }
}
