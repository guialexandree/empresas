import { Empresa } from '@/1-domain/entities/empresa/empresa'
import { EmpresaEntity } from '@/3-infra/database/typeorm/entities/empresa.entity'

export class EmpresaMapper {
  toDomain(entity: EmpresaEntity): Empresa {
    return Empresa.restaurar({
      cnpjBasico: entity.cnpjBasico,
      razaoSocial: entity.razaoSocial,
      naturezaJuridica: entity.naturezaJuridica,
      qualificacaoResponsavel: entity.qualificacaoResponsavel,
      capitalSocial:
        entity.capitalSocial === null ? null : Number(entity.capitalSocial),
      porte: entity.porte,
      enteFederativoResponsavel: entity.enteFederativoResponsavel,
    })
  }

  toPersistence(company: Empresa): Record<string, unknown> {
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
}
