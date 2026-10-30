import { Injectable } from '@nestjs/common'
import { TipoArquivoImportacao } from '@/1-domain/models/tipo-arquivo-importacao.enum'
import { ReceitaCsvMapperBase } from '@/3-infra/importacao/mappers/receita-csv.mapper-base'

@Injectable()
export class EmpresaCsvMapper extends ReceitaCsvMapperBase {
  protected readonly tabela = 'empresas'
  protected readonly colunas = [
    'competencia',
    'cnpj_basico',
    'razao_social',
    'natureza_juridica',
    'qualificacao_responsavel',
    'capital_social',
    'porte',
    'ente_federativo_responsavel',
  ] as const

  toCopyRow(competencia: string, raw: string[]): string {
    if (raw.length !== 7)
      throw new Error(
        `Layout ${TipoArquivoImportacao.EMPRESAS}: esperado 7, recebido ${raw.length}`,
      )

    return this.csvRow([
      competencia,
      ...raw.slice(0, 4),
      raw[4].replace(',', '.'),
      ...raw.slice(5),
    ])
  }
}
