export interface EstabelecimentoProps {
  cnpjBasico: string
  cnpjOrdem: string
  cnpjDv: string
  cnpj: string
  identificadorMatrizFilial?: string | null
  nomeFantasia?: string | null
  situacaoCadastral?: string | null
  dataSituacaoCadastral?: string | null
  motivoSituacaoCadastral?: string | null
  nomeCidadeExterior?: string | null
  pais?: string | null
  dataInicioAtividade?: string | null
  cnaeFiscalPrincipal?: string | null
  cnaeFiscalSecundaria?: string | null
  tipoLogradouro?: string | null
  logradouro?: string | null
  numero?: string | null
  complemento?: string | null
  bairro?: string | null
  cep?: string | null
  uf?: string | null
  municipio?: string | null
  ddd1?: string | null
  telefone1?: string | null
  ddd2?: string | null
  telefone2?: string | null
  dddFax?: string | null
  fax?: string | null
  correioEletronico?: string | null
  situacaoEspecial?: string | null
  dataSituacaoEspecial?: string | null
}
