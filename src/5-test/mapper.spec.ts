import { Empresa } from '@/1-domain/entities/empresa/empresa'
import { Estabelecimento } from '@/1-domain/entities/estabelecimento/estabelecimento'
import { EmpresaMapper } from '@/3-infra/database/mapper/empresa.mapper'
import { EstabelecimentoMapper } from '@/3-infra/database/mapper/estabelecimento.mapper'
import { EmpresaEntity } from '@/3-infra/database/typeorm/entities/empresa.entity'
import { EstabelecimentoEntity } from '@/3-infra/database/typeorm/entities/estabelecimento.entity'
import { GetEmpresaDto } from '@/2-application/empresa/queries/get-empresa/get-empresa.dto'
import { GetEstabelecimentoDto } from '@/2-application/estabelecimento/queries/get-estabelecimento/get-estabelecimento.dto'
import { GetEstabelecimentosDto } from '@/2-application/estabelecimento/queries/get-estabelecimentos/get-estabelecimentos.dto'

describe('mapeamento explícito do catálogo', () => {
  it('mapeia a empresa sem conversão genérica de nomes', () => {
    const company = Empresa.criar({
      cnpjBasico: '00000001',
      razaoSocial: 'ACME',
      porte: '01',
    })
    const mapper = new EmpresaMapper()
    expect(mapper.toPersistence(company)).toMatchObject({
      cnpj_basico: '00000001',
      razao_social: 'ACME',
      porte: '01',
    })
    expect(
      mapper.toDomain(
        Object.assign(new EmpresaEntity(), {
          cnpjBasico: '00000001',
          razaoSocial: 'ACME',
          porte: '01',
        }),
      ).razaoSocial,
    ).toBe('ACME')
  })

  it('mapeia os códigos do estabelecimento', () => {
    const establishment = Estabelecimento.criar({
      cnpjBasico: '00000001',
      cnpjOrdem: '0001',
      cnpjDv: '91',
      cnpj: '00000001000191',
      uf: 'SP',
      correioEletronico: 'contato@example.com',
    })
    const mapper = new EstabelecimentoMapper()
    expect(mapper.toPersistence(establishment)).toMatchObject({
      cnpj: '00000001000191',
      cnpj_basico: '00000001',
      uf: 'SP',
      correio_eletronico: 'contato@example.com',
    })

    const restored = mapper.toDomain(
      Object.assign(new EstabelecimentoEntity(), {
        cnpjBasico: '00000001',
        cnpjOrdem: '0001',
        cnpjDv: '91',
        cnpj: '00000001000191',
        dddFax: '11',
        correioEletronico: 'contato@example.com',
      }),
    )
    expect(restored.dddFax).toBe('11')
    expect(restored.correioEletronico).toBe('contato@example.com')
  })

  it('mapeia entidades hidratadas pelo TypeORM para a resposta do catálogo', () => {
    const empresa = Object.assign(new EmpresaEntity(), {
      cnpjBasico: '00000001',
      razaoSocial: 'ACME',
      capitalSocial: '123.45',
    })
    const estabelecimento = Object.assign(new EstabelecimentoEntity(), {
      cnpjBasico: '00000001',
      cnpjOrdem: '0001',
      cnpjDv: '91',
      cnpj: '00000001000191',
      uf: 'SP',
      dddFax: '11',
    })

    expect(new GetEmpresaDto().mapTo(empresa)).toMatchObject({
      cnpjBasico: '00000001',
      capitalSocial: 123.45,
    })
    expect(new GetEstabelecimentoDto().mapTo(estabelecimento)).toMatchObject({
      cnpj: '00000001000191',
      dddFax: '11',
    })
    estabelecimento.company = empresa
    expect(new GetEstabelecimentosDto().mapTo(estabelecimento)).toMatchObject({
      cnpj: '00000001000191',
      company: { cnpjBasico: '00000001', capitalSocial: 123.45 },
    })
  })
})
