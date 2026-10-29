import { Company } from '@/1-domain/entities/company/company'
import { Establishment } from '@/1-domain/entities/establishment/establishment'
import { CompanyMapper } from '@/3-infra/database/mapper/company.mapper'
import { EstablishmentMapper } from '@/3-infra/database/mapper/establishment.mapper'

describe('persistência das alterações de domínio', () => {
  it('persiste apenas a razão social alterada e normalizada', () => {
    const company = Company.criar({
      cnpjBasico: '00000001',
      razaoSocial: 'ACME',
      porte: '01',
    })
    company.alterarDados({ razaoSocial: ' NOVA ACME ' })

    expect(new CompanyMapper().toPersistencePatch(company, ['razaoSocial'])).toEqual({
      razao_social: 'NOVA ACME',
    })
  })

  it('mapeia os códigos do estabelecimento e persiste apenas o campo alterado', () => {
    const establishment = Establishment.criar({
      cnpjBasico: '00000001',
      cnpjOrdem: '0001',
      cnpjDv: '91',
      cnpj: '00000001000191',
      uf: 'SP',
      correioEletronico: 'contato@example.com',
    })
    const mapper = new EstablishmentMapper()
    expect(mapper.toPersistence(establishment)).toMatchObject({
      cnpj: '00000001000191',
      cnpj_basico: '00000001',
      uf: 'SP',
      correio_eletronico: 'contato@example.com',
    })

    establishment.alterarDados({ uf: 'RJ' })
    expect(mapper.toPersistencePatch(establishment, ['uf'])).toEqual({ uf: 'RJ' })
  })
})
