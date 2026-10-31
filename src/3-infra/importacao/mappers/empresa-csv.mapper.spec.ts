import { EmpresaCsvMapper } from '@/3-infra/importacao/mappers/empresa-csv.mapper'

describe('CSV de empresas da Receita', () => {
  const mapper = new EmpresaCsvMapper()

  it('converte capital social e protege delimitadores em empresas', () => {
    const row = mapper.toCopyRow('2026-10', [
      '12345678',
      'Empresa, Teste',
      '2062',
      '49',
      '1234,56',
      '01',
      '',
    ])

    expect(row).toBe(
      '"2026-10","12345678","Empresa, Teste","2062","49","1234.56","01",\n',
    )
    expect(mapper.copySql()).toContain(
      'COPY empresas (competencia,cnpj_basico,razao_social',
    )
    expect(mapper.copySql('importacao_empresas_stage')).toContain(
      'COPY importacao_empresas_stage (competencia,cnpj_basico,razao_social',
    )
  })

  it('recusa layout com quantidade incorreta de campos', () => {
    expect(() => mapper.toCopyRow('2026-10', [])).toThrow(
      'Layout companies: esperado 7, recebido 0',
    )
  })

  it('preserva razão social vazia sem converter campos opcionais vazios em texto', () => {
    const row = mapper.toCopyRow('2026-10', [
      '12345678',
      '',
      '',
      '',
      '',
      '01',
      '',
    ])

    expect(row).toBe('"2026-10","12345678","",,,,"01",\n')
  })
})
