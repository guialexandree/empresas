import { EstabelecimentoExportacaoTxtMapper } from '@/3-infra/exportacao/mappers/estabelecimento-exportacao-txt.mapper'

describe('TXT de CNPJs exportados', () => {
  it('escreve um CNPJ por linha, sem cabeçalho ou outras colunas', () => {
    const mapper = new EstabelecimentoExportacaoTxtMapper()

    expect(mapper.linha('12345678000190')).toBe('12345678000190\n')
    expect(mapper.linha('98765432000100')).toBe('98765432000100\n')
    expect(() => mapper.linha('123')).toThrow('CNPJ inválido para TXT')
  })
})
