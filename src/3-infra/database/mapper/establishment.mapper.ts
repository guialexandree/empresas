import { Establishment } from '@/1-domain/entities/establishment/establishment'
import { EstablishmentProps } from '@/1-domain/models/establishment.model'
import { snake, toSnake, toCamel } from '@/3-infra/database/mapper/mapper-utils'

export class EstablishmentMapper {
  toDomain(data: Record<string, unknown>): Establishment {
    return Establishment.restaurar(
      toCamel(data) as unknown as EstablishmentProps,
    )
  }
  toPersistence(establishment: Establishment): Record<string, unknown> {
    return toSnake({
      cnpjBasico: establishment.cnpjBasico,
      cnpjOrdem: establishment.cnpjOrdem,
      cnpjDv: establishment.cnpjDv,
      cnpj: establishment.id,
      identificadorMatrizFilial: establishment.identificadorMatrizFilial,
      nomeFantasia: establishment.nomeFantasia,
      situacaoCadastral: establishment.situacaoCadastral,
      dataSituacaoCadastral: establishment.dataSituacaoCadastral,
      motivoSituacaoCadastral: establishment.motivoSituacaoCadastral,
      nomeCidadeExterior: establishment.nomeCidadeExterior,
      pais: establishment.pais,
      dataInicioAtividade: establishment.dataInicioAtividade,
      cnaeFiscalPrincipal: establishment.cnaeFiscalPrincipal,
      cnaeFiscalSecundaria: establishment.cnaeFiscalSecundaria,
      tipoLogradouro: establishment.tipoLogradouro,
      logradouro: establishment.logradouro,
      numero: establishment.numero,
      complemento: establishment.complemento,
      bairro: establishment.bairro,
      cep: establishment.cep,
      uf: establishment.uf,
      municipio: establishment.municipio,
      ddd1: establishment.ddd1,
      telefone1: establishment.telefone1,
      ddd2: establishment.ddd2,
      telefone2: establishment.telefone2,
      dddFax: establishment.dddFax,
      fax: establishment.fax,
      correioEletronico: establishment.correioEletronico,
      situacaoEspecial: establishment.situacaoEspecial,
      dataSituacaoEspecial: establishment.dataSituacaoEspecial,
    })
  }
  toPersistencePatch(
    establishment: Establishment,
    keys: string[],
  ): Record<string, unknown> {
    const data = this.toPersistence(establishment)
    return Object.fromEntries(keys.map((key) => [snake(key), data[snake(key)]]))
  }
  toDto(data: Record<string, unknown>): Record<string, unknown> {
    return toCamel(data)
  }
}
