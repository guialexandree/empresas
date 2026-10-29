import { Company } from '@/1-domain/entities/company/company'
import { Establishment } from '@/1-domain/entities/establishment/establishment'
import { CompanyMapper } from '@/3-infra/database/mapper/company.mapper'
import { EstablishmentMapper } from '@/3-infra/database/mapper/establishment.mapper'

describe('mapeamento explícito do catálogo', () => {
  it('mapeia a empresa sem conversão genérica de nomes', () => {
    const company = Company.criar({
      cnpjBasico: '00000001',
      razaoSocial: 'ACME',
      porte: '01',
    })
    const mapper = new CompanyMapper()
    expect(mapper.toPersistence(company)).toMatchObject({
      cnpj_basico: '00000001',
      razao_social: 'ACME',
      porte: '01',
    })
    expect(
      mapper.toDto({
        cnpj_basico: '00000001',
        razao_social: 'ACME',
        porte: '01',
      }),
    ).toMatchObject({ cnpjBasico: '00000001', razaoSocial: 'ACME' })
  })

  it('mapeia os códigos do estabelecimento', () => {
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

    expect(
      mapper.toDto({
        cnpj_basico: '00000001',
        cnpj_ordem: '0001',
        cnpj_dv: '91',
        cnpj: '00000001000191',
        ddd_fax: '11',
        correio_eletronico: 'contato@example.com',
      }),
    ).toMatchObject({
      dddFax: '11',
      correioEletronico: 'contato@example.com',
    })
  })
})
