import { Company } from '@/1-domain/entities/company/company'
import { Establishment } from '@/1-domain/entities/establishment/establishment'
import { Export } from '@/1-domain/entities/export/export'
import { ExportStatus } from '@/1-domain/models/export-status.enum'
import { DomainValidationError } from '@/1-domain/errors/domain-validation-error'
import {
  parseDays,
  parseFilters,
} from '@/2-application/shared/queries/catalog-filters'

describe('invariantes do domínio', () => {
  it('normaliza empresa e valida o identificador', () => {
    const company = Company.criar({
      cnpjBasico: '00000001',
      razaoSocial: ' ACME ',
    })
    expect(company.razaoSocial).toBe('ACME')
    expect(() =>
      Company.criar({ cnpjBasico: '123', razaoSocial: 'ACME' }),
    ).toThrow(DomainValidationError)
  })

  it('confere as partes do CNPJ', () => {
    expect(() =>
      Establishment.criar({
        cnpjBasico: '00000001',
        cnpjOrdem: '0001',
        cnpjDv: '91',
        cnpj: '00000001000192',
      }),
    ).toThrow(DomainValidationError)
    const establishment = Establishment.criar({
      cnpjBasico: '00000001',
      cnpjOrdem: '0001',
      cnpjDv: '91',
      cnpj: '00000001000191',
    })
    expect(establishment.id).toBe('00000001000191')
  })

  it('recusa transição inválida de exportação', () => {
    const exportacao = Export.criar({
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
    expect(exportacao.status).toBe(ExportStatus.COMPLETED)
  })
})

describe('filtros de aplicação', () => {
  it('rejeita intervalo de exclusão inválido', () => {
    expect(() => parseDays(0)).toThrow()
    expect(() => parseDays(1.5)).toThrow()
    expect(parseDays(30)).toBe(30)
  })
  it('rejeita filtro desconhecido', () => {
    expect(() => parseFilters({ sql: 'DROP TABLE' })).toThrow()
  })
})
