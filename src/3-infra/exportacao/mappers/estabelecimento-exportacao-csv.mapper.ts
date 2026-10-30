type RegistroExportacao = {
  cnpj: string
  empresa: Record<string, unknown>
  estabelecimento: Record<string, unknown>
}

const campos = {
  cnpj: (registro: RegistroExportacao) => registro.cnpj,
  razaoSocial: (registro: RegistroExportacao) => registro.empresa.razao_social,
  nomeFantasia: (registro: RegistroExportacao) =>
    registro.estabelecimento.nome_fantasia,
  porte: (registro: RegistroExportacao) => registro.empresa.porte,
  situacaoCadastral: (registro: RegistroExportacao) =>
    registro.estabelecimento.situacao_cadastral,
  dataInicioAtividade: (registro: RegistroExportacao) =>
    registro.estabelecimento.data_inicio_atividade,
  cnaeFiscalPrincipal: (registro: RegistroExportacao) =>
    registro.estabelecimento.cnae_fiscal_principal,
  uf: (registro: RegistroExportacao) => registro.estabelecimento.uf,
  municipio: (registro: RegistroExportacao) =>
    registro.estabelecimento.municipio,
  telefone: (registro: RegistroExportacao) => {
    const estabelecimento = registro.estabelecimento
    const ddd = estabelecimento.ddd1 ?? estabelecimento.ddd2 ?? ''
    const numero = estabelecimento.telefone1 ?? estabelecimento.telefone2 ?? ''
    return `${ddd}${numero}`
  },
  correioEletronico: (registro: RegistroExportacao) =>
    registro.estabelecimento.correio_eletronico,
}

type ColunaExportacao = keyof typeof campos

function csvCell(value: unknown): string {
  const string = value == null ? '' : String(value)
  const safe =
    /^[\s]*[=+\-@]/.test(string) || /^[\t\r\n]/.test(string)
      ? `'${string}`
      : string
  return `"${safe.replace(/"/g, '""')}"`
}

export class EstabelecimentoExportacaoCsvMapper {
  static colunasDisponiveis(): ColunaExportacao[] {
    return Object.keys(campos) as ColunaExportacao[]
  }

  colunasValidas(colunas: unknown): colunas is ColunaExportacao[] {
    return (
      Array.isArray(colunas) &&
      colunas.length > 0 &&
      new Set(colunas).size === colunas.length &&
      colunas.every(
        (coluna) =>
          typeof coluna === 'string' &&
          Object.prototype.hasOwnProperty.call(campos, coluna),
      )
    )
  }

  cabecalho(colunas: readonly ColunaExportacao[]): string {
    return colunas.map(csvCell).join(',') + '\n'
  }

  linha(
    colunas: readonly ColunaExportacao[],
    registro: RegistroExportacao,
  ): string {
    return (
      colunas.map((coluna) => csvCell(campos[coluna](registro))).join(',') +
      '\n'
    )
  }
}
