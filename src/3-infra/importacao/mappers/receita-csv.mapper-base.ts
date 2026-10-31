export abstract class ReceitaCsvMapperBase {
  protected abstract readonly tabela: string
  protected abstract readonly colunas: readonly string[]

  copySql(table = this.tabela): string {
    return `COPY ${table} (${this.colunas.join(',')}) FROM STDIN WITH (FORMAT csv, DELIMITER ',', NULL '')`
  }

  abstract toCopyRow(competencia: string, raw: string[]): string

  protected csvRow(values: readonly (string | null | undefined)[]): string {
    // No COPY CSV, campo vazio sem aspas é NULL; "" é texto vazio.
    return (
      values
        .map((value) => (value == null ? '' : `"${value.replace(/"/g, '""')}"`))
        .join(',') + '\n'
    )
  }
}
