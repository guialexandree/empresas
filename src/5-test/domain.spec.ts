import { Empresa } from '@/1-domain/entities/empresa/empresa'
import { Estabelecimento } from '@/1-domain/entities/estabelecimento/estabelecimento'
import { Exportacao } from '@/1-domain/entities/exportacao/exportacao'
import { StatusExportacao } from '@/1-domain/models/status-exportacao.enum'
import { DomainValidationError } from '@/1-domain/errors/domain-validation-error'

describe('invariantes do domínio', () => {
  it('normaliza empresa e valida o identificador', () => {
    const company = Empresa.criar({
      cnpjBasico: '00000001',
      razaoSocial: ' ACME ',
    })
    expect(company.razaoSocial).toBe('ACME')
    expect(() =>
      Empresa.criar({ cnpjBasico: '123', razaoSocial: 'ACME' }),
    ).toThrow(DomainValidationError)
  })

  it('confere as partes do CNPJ', () => {
    expect(() =>
      Estabelecimento.criar({
        cnpjBasico: '00000001',
        cnpjOrdem: '0001',
        cnpjDv: '91',
        cnpj: '00000001000192',
      }),
    ).toThrow(DomainValidationError)
    const establishment = Estabelecimento.criar({
      cnpjBasico: '00000001',
      cnpjOrdem: '0001',
      cnpjDv: '91',
      cnpj: '00000001000191',
    })
    expect(establishment.id).toBe('00000001000191')
  })

  it('recusa transição inválida de exportação', () => {
    const exportacao = Exportacao.criar({
      id: 'job',
      filtros: {},
      formato: 'CSV',
      competencia: '2026-10',
      totalRegistros: 0,
      criadaEm: new Date(),
    })
    expect(() => exportacao.concluir('job.csv', 1, new Date())).toThrow(
      DomainValidationError,
    )
    exportacao.iniciar(new Date())
    exportacao.concluir('job.csv', 1, new Date())
    expect(exportacao.status).toBe(StatusExportacao.COMPLETED)
  })

  it('aceita TXT como formato de exportação', () => {
    const exportacao = Exportacao.criar({
      id: 'txt-job',
      filtros: {},
      formato: 'TXT',
      competencia: '2026-10',
      totalRegistros: 1000,
      criadaEm: new Date(),
    })

    expect(exportacao.formato).toBe('TXT')
  })
})
