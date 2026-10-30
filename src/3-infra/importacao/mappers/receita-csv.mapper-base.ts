export abstract class ReceitaCsvMapperBase {
  protected abstract readonly tabela: string
  protected abstract readonly colunas: readonly string[]

  copySql(): string {
    return `COPY ${this.tabela} (${this.colunas.join(',')}) FROM STDIN WITH (FORMAT csv, DELIMITER ',', NULL '')`
  }

  abstract toCopyRow(competencia: string, raw: string[]): string

  protected csvRow(values: readonly (string | null | undefined)[]): string {
    return (
      values
        .map((value) =>
          value == null || value === '' ? '' : `"${value.replace(/"/g, '""')}"`,
        )
        .join(',') + '\n'
    )
  }
}
