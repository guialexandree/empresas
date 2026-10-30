import { EstabelecimentoCsvMapper } from '@/3-infra/importacao/mappers/estabelecimento-csv.mapper'

describe('CSV de estabelecimentos da Receita', () => {
  const mapper = new EstabelecimentoCsvMapper()

  it('monta CNPJ e datas sem alterar a ordem das colunas', () => {
    const raw = Array(30).fill('') as string[]
    raw[0] = '12345678'
    raw[1] = '0001'
    raw[2] = '90'
    raw[6] = '20261029'
    raw[10] = '00000000'
    raw[29] = '20260101'

    const fields = mapper.toCopyRow('2026-10', raw).trimEnd().split(',')
    expect(fields).toHaveLength(32)
    expect(fields.slice(0, 5)).toEqual([
      '"2026-10"',
      '"12345678"',
      '"0001"',
      '"90"',
      '"12345678000190"',
    ])
    expect(fields[8]).toBe('"2026-10-29"')
    expect(fields[12]).toBe('')
    expect(fields[31]).toBe('"2026-01-01"')
    expect(mapper.copySql()).toContain(
      'COPY estabelecimentos (competencia,cnpj_basico,cnpj_ordem',
    )
  })

  it('recusa layout com quantidade incorreta de campos', () => {
    expect(() => mapper.toCopyRow('2026-10', [])).toThrow(
      'Layout establishments: esperado 30, recebido 0',
    )
  })
})
