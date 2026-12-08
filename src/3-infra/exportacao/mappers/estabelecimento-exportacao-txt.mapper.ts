export class EstabelecimentoExportacaoTxtMapper {
  linha(cnpj: string): string {
    if (!/^\d{14}$/.test(cnpj)) {
      throw new Error('CNPJ inválido para TXT')
    }

    return `${cnpj}\n`
  }
}
