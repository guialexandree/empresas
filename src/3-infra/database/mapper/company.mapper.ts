import { Company } from '@/1-domain/entities/company/company'
import { CompanyProps } from '@/1-domain/models/company.model'

type CompanyRow = {
  cnpj_basico: string
  razao_social: string
  natureza_juridica?: string | null
  qualificacao_responsavel?: string | null
  capital_social?: number | null
  porte?: string | null
  ente_federativo_responsavel?: string | null
}

export class CompanyMapper {
  toDomain(data: Record<string, unknown>): Company {
    return Company.restaurar(this.toDto(data))
  }
  toPersistence(company: Company): Record<string, unknown> {
    return {
      cnpj_basico: company.id,
      razao_social: company.razaoSocial,
      natureza_juridica: company.naturezaJuridica,
      qualificacao_responsavel: company.qualificacaoResponsavel,
      capital_social: company.capitalSocial,
      porte: company.porte,
      ente_federativo_responsavel: company.enteFederativoResponsavel,
    }
  }
  toDto(data: Record<string, unknown>): CompanyProps {
    const row = data as CompanyRow
    return {
      cnpjBasico: row.cnpj_basico,
      razaoSocial: row.razao_social,
      naturezaJuridica: row.natureza_juridica,
      qualificacaoResponsavel: row.qualificacao_responsavel,
      capitalSocial: row.capital_social,
      porte: row.porte,
      enteFederativoResponsavel: row.ente_federativo_responsavel,
    }
  }
}
