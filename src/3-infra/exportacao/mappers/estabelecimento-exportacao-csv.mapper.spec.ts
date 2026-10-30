import { EstabelecimentoExportacaoCsvMapper } from '@/3-infra/exportacao/mappers/estabelecimento-exportacao-csv.mapper'

describe('CSV de estabelecimentos exportados', () => {
  const mapper = new EstabelecimentoExportacaoCsvMapper()

  it('preserva a seleção e a ordem das colunas e escapa valores de planilha', () => {
    const colunas = ['telefone', 'razaoSocial', 'cnpj'] as const
    expect(mapper.colunasValidas(colunas)).toBe(true)
    expect(mapper.cabecalho(colunas)).toBe('"telefone","razaoSocial","cnpj"\n')
    expect(
      mapper.linha(colunas, {
        cnpj: '12345678000190',
        empresa: { razao_social: '=SOMA(1,2)' },
        estabelecimento: { ddd1: '11', telefone1: '999999999' },
      }),
    ).toBe('"11999999999","\'=SOMA(1,2)","12345678000190"\n')
  })

  it('recusa colunas ausentes, repetidas ou fora do mapeamento', () => {
    expect(mapper.colunasValidas(undefined)).toBe(false)
    expect(mapper.colunasValidas([])).toBe(false)
    expect(mapper.colunasValidas(['cnpj', 'cnpj'])).toBe(false)
    expect(mapper.colunasValidas(['cnpj', 'colunaInexistente'])).toBe(false)
  })
})
