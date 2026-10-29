import { Establishment } from '@/1-domain/entities/establishment/establishment'
import { EstablishmentProps } from '@/1-domain/models/establishment.model'

type EstablishmentRow = {
  cnpj_basico: string
  cnpj_ordem: string
  cnpj_dv: string
  cnpj: string
  identificador_matriz_filial?: string | null
  nome_fantasia?: string | null
  situacao_cadastral?: string | null
  data_situacao_cadastral?: string | null
  motivo_situacao_cadastral?: string | null
  nome_cidade_exterior?: string | null
  pais?: string | null
  data_inicio_atividade?: string | null
  cnae_fiscal_principal?: string | null
  cnae_fiscal_secundaria?: string | null
  tipo_logradouro?: string | null
  logradouro?: string | null
  numero?: string | null
  complemento?: string | null
  bairro?: string | null
  cep?: string | null
  uf?: string | null
  municipio?: string | null
  ddd1?: string | null
  telefone1?: string | null
  ddd2?: string | null
  telefone2?: string | null
  ddd_fax?: string | null
  fax?: string | null
  correio_eletronico?: string | null
  situacao_especial?: string | null
  data_situacao_especial?: string | null
}

export class EstablishmentMapper {
  toDomain(data: Record<string, unknown>): Establishment {
    return Establishment.restaurar(this.toDto(data))
  }
  toPersistence(establishment: Establishment): Record<string, unknown> {
    return {
      cnpj_basico: establishment.cnpjBasico,
      cnpj_ordem: establishment.cnpjOrdem,
      cnpj_dv: establishment.cnpjDv,
      cnpj: establishment.id,
      identificador_matriz_filial: establishment.identificadorMatrizFilial,
      nome_fantasia: establishment.nomeFantasia,
      situacao_cadastral: establishment.situacaoCadastral,
      data_situacao_cadastral: establishment.dataSituacaoCadastral,
      motivo_situacao_cadastral: establishment.motivoSituacaoCadastral,
      nome_cidade_exterior: establishment.nomeCidadeExterior,
      pais: establishment.pais,
      data_inicio_atividade: establishment.dataInicioAtividade,
      cnae_fiscal_principal: establishment.cnaeFiscalPrincipal,
      cnae_fiscal_secundaria: establishment.cnaeFiscalSecundaria,
      tipo_logradouro: establishment.tipoLogradouro,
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
      ddd_fax: establishment.dddFax,
      fax: establishment.fax,
      correio_eletronico: establishment.correioEletronico,
      situacao_especial: establishment.situacaoEspecial,
      data_situacao_especial: establishment.dataSituacaoEspecial,
    }
  }
  toDto(data: Record<string, unknown>): EstablishmentProps {
    const row = data as EstablishmentRow
    return {
      cnpjBasico: row.cnpj_basico,
      cnpjOrdem: row.cnpj_ordem,
      cnpjDv: row.cnpj_dv,
      cnpj: row.cnpj,
      identificadorMatrizFilial: row.identificador_matriz_filial,
      nomeFantasia: row.nome_fantasia,
      situacaoCadastral: row.situacao_cadastral,
      dataSituacaoCadastral: row.data_situacao_cadastral,
      motivoSituacaoCadastral: row.motivo_situacao_cadastral,
      nomeCidadeExterior: row.nome_cidade_exterior,
      pais: row.pais,
      dataInicioAtividade: row.data_inicio_atividade,
      cnaeFiscalPrincipal: row.cnae_fiscal_principal,
      cnaeFiscalSecundaria: row.cnae_fiscal_secundaria,
      tipoLogradouro: row.tipo_logradouro,
      logradouro: row.logradouro,
      numero: row.numero,
      complemento: row.complemento,
      bairro: row.bairro,
      cep: row.cep,
      uf: row.uf,
      municipio: row.municipio,
      ddd1: row.ddd1,
      telefone1: row.telefone1,
      ddd2: row.ddd2,
      telefone2: row.telefone2,
      dddFax: row.ddd_fax,
      fax: row.fax,
      correioEletronico: row.correio_eletronico,
      situacaoEspecial: row.situacao_especial,
      dataSituacaoEspecial: row.data_situacao_especial,
    }
  }
}
