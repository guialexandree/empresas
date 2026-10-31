import { Injectable } from '@nestjs/common'
import { TipoArquivoImportacao } from '@/1-domain/models/tipo-arquivo-importacao.enum'
import { ReceitaCsvMapperBase } from '@/3-infra/importacao/mappers/receita-csv.mapper-base'

@Injectable()
export class EstabelecimentoCsvMapper extends ReceitaCsvMapperBase {
  protected readonly tabela = 'estabelecimentos'
  protected readonly colunas = [
    'competencia',
    'cnpj_basico',
    'cnpj_ordem',
    'cnpj_dv',
    'cnpj',
    'identificador_matriz_filial',
    'nome_fantasia',
    'situacao_cadastral',
    'data_situacao_cadastral',
    'motivo_situacao_cadastral',
    'nome_cidade_exterior',
    'pais',
    'data_inicio_atividade',
    'cnae_fiscal_principal',
    'cnae_fiscal_secundaria',
    'tipo_logradouro',
    'logradouro',
    'numero',
    'complemento',
    'bairro',
    'cep',
    'uf',
    'municipio',
    'ddd1',
    'telefone1',
    'ddd2',
    'telefone2',
    'ddd_fax',
    'fax',
    'correio_eletronico',
    'situacao_especial',
    'data_situacao_especial',
  ] as const

  toCopyRow(competencia: string, raw: string[]): string {
    if (raw.length !== 30)
      throw new Error(
        `Layout ${TipoArquivoImportacao.ESTABELECIMENTOS}: esperado 30, recebido ${raw.length}`,
      )

    return this.csvRow([
      competencia,
      raw[0],
      raw[1],
      raw[2],
      `${raw[0]}${raw[1]}${raw[2]}`,
      ...raw.slice(3, 6).map((value) => value || null),
      this.date(raw[6]),
      ...raw.slice(7, 10).map((value) => value || null),
      this.date(raw[10]),
      ...raw.slice(11, 29).map((value) => value || null),
      this.date(raw[29]),
    ])
  }

  private date(value: string): string | null {
    return /^\d{8}$/.test(value) && value !== '00000000'
      ? `${value.slice(0, 4)}-${value.slice(4, 6)}-${value.slice(6)}`
      : null
  }
}
