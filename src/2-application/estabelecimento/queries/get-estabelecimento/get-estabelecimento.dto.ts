import { EstabelecimentoEntity } from '@/3-infra/database/typeorm/entities/estabelecimento.entity'

export class GetEstabelecimentoDto {
  cnpjBasico!: string
  cnpjOrdem!: string
  cnpjDv!: string
  cnpj!: string
  identificadorMatrizFilial!: string | null
  nomeFantasia!: string | null
  situacaoCadastral!: string | null
  dataSituacaoCadastral!: string | null
  motivoSituacaoCadastral!: string | null
  nomeCidadeExterior!: string | null
  pais!: string | null
  dataInicioAtividade!: string | null
  cnaeFiscalPrincipal!: string | null
  cnaeFiscalSecundaria!: string | null
  tipoLogradouro!: string | null
  logradouro!: string | null
  numero!: string | null
  complemento!: string | null
  bairro!: string | null
  cep!: string | null
  uf!: string | null
  municipio!: string | null
  ddd1!: string | null
  telefone1!: string | null
  ddd2!: string | null
  telefone2!: string | null
  dddFax!: string | null
  fax!: string | null
  correioEletronico!: string | null
  situacaoEspecial!: string | null
  dataSituacaoEspecial!: string | null

  mapTo(entity: EstabelecimentoEntity): this {
    this.cnpjBasico = entity.cnpjBasico
    this.cnpjOrdem = entity.cnpjOrdem
    this.cnpjDv = entity.cnpjDv
    this.cnpj = entity.cnpj
    this.identificadorMatrizFilial = entity.identificadorMatrizFilial
    this.nomeFantasia = entity.nomeFantasia
    this.situacaoCadastral = entity.situacaoCadastral
    this.dataSituacaoCadastral = entity.dataSituacaoCadastral
    this.motivoSituacaoCadastral = entity.motivoSituacaoCadastral
    this.nomeCidadeExterior = entity.nomeCidadeExterior
    this.pais = entity.pais
    this.dataInicioAtividade = entity.dataInicioAtividade
    this.cnaeFiscalPrincipal = entity.cnaeFiscalPrincipal
    this.cnaeFiscalSecundaria = entity.cnaeFiscalSecundaria
    this.tipoLogradouro = entity.tipoLogradouro
    this.logradouro = entity.logradouro
    this.numero = entity.numero
    this.complemento = entity.complemento
    this.bairro = entity.bairro
    this.cep = entity.cep
    this.uf = entity.uf
    this.municipio = entity.municipio
    this.ddd1 = entity.ddd1
    this.telefone1 = entity.telefone1
    this.ddd2 = entity.ddd2
    this.telefone2 = entity.telefone2
    this.dddFax = entity.dddFax
    this.fax = entity.fax
    this.correioEletronico = entity.correioEletronico
    this.situacaoEspecial = entity.situacaoEspecial
    this.dataSituacaoEspecial = entity.dataSituacaoEspecial
    return this
  }
}
