import { BaseEntity } from '@/1-domain/interfaces/base-entity'
import { EstablishmentProps } from '@/1-domain/models/establishment.model'
import { Guard } from '@/1-domain/validators/guard'
import { Validator } from '@/1-domain/validators/validator'

export class Establishment extends BaseEntity<string> {
  private _props: EstablishmentProps
  private constructor(props: EstablishmentProps) {
    super(props.cnpj)
    this._props = props
  }

  static criar(model: EstablishmentProps): Establishment {
    Guard.enforce(Establishment.podeCriar(model))
    return new Establishment({ ...model })
  }
  static restaurar(props: EstablishmentProps): Establishment {
    return new Establishment({ ...props })
  }
  get cnpjBasico(): string {
    return this._props.cnpjBasico
  }
  get cnpjOrdem(): string {
    return this._props.cnpjOrdem
  }
  get cnpjDv(): string {
    return this._props.cnpjDv
  }
  get identificadorMatrizFilial(): string | null | undefined {
    return this._props.identificadorMatrizFilial
  }
  get nomeFantasia(): string | null | undefined {
    return this._props.nomeFantasia
  }
  get situacaoCadastral(): string | null | undefined {
    return this._props.situacaoCadastral
  }
  get dataSituacaoCadastral(): string | null | undefined {
    return this._props.dataSituacaoCadastral
  }
  get motivoSituacaoCadastral(): string | null | undefined {
    return this._props.motivoSituacaoCadastral
  }
  get nomeCidadeExterior(): string | null | undefined {
    return this._props.nomeCidadeExterior
  }
  get pais(): string | null | undefined {
    return this._props.pais
  }
  get dataInicioAtividade(): string | null | undefined {
    return this._props.dataInicioAtividade
  }
  get cnaeFiscalPrincipal(): string | null | undefined {
    return this._props.cnaeFiscalPrincipal
  }
  get cnaeFiscalSecundaria(): string | null | undefined {
    return this._props.cnaeFiscalSecundaria
  }
  get tipoLogradouro(): string | null | undefined {
    return this._props.tipoLogradouro
  }
  get logradouro(): string | null | undefined {
    return this._props.logradouro
  }
  get numero(): string | null | undefined {
    return this._props.numero
  }
  get complemento(): string | null | undefined {
    return this._props.complemento
  }
  get bairro(): string | null | undefined {
    return this._props.bairro
  }
  get cep(): string | null | undefined {
    return this._props.cep
  }
  get uf(): string | null | undefined {
    return this._props.uf
  }
  get municipio(): string | null | undefined {
    return this._props.municipio
  }
  get ddd1(): string | null | undefined {
    return this._props.ddd1
  }
  get telefone1(): string | null | undefined {
    return this._props.telefone1
  }
  get ddd2(): string | null | undefined {
    return this._props.ddd2
  }
  get telefone2(): string | null | undefined {
    return this._props.telefone2
  }
  get dddFax(): string | null | undefined {
    return this._props.dddFax
  }
  get fax(): string | null | undefined {
    return this._props.fax
  }
  get correioEletronico(): string | null | undefined {
    return this._props.correioEletronico
  }
  get situacaoEspecial(): string | null | undefined {
    return this._props.situacaoEspecial
  }
  get dataSituacaoEspecial(): string | null | undefined {
    return this._props.dataSituacaoEspecial
  }

  alterarDados(
    patch: Partial<
      Omit<EstablishmentProps, 'cnpj' | 'cnpjBasico' | 'cnpjOrdem' | 'cnpjDv'>
    >,
  ): void {
    Guard.enforce(
      Validator.init().join(
        Validator.campo(
          'cnpj',
          ['cnpj', 'cnpjBasico', 'cnpjOrdem', 'cnpjDv'].some(
            (key) => key in patch,
          ),
        ).false('CNPJ não pode ser alterado.'),
        Validator.campo('uf', patch.uf).maxLength(2),
        Validator.campo('cep', patch.cep).maxLength(8),
      ),
    )
    this._props = { ...this._props, ...patch }
  }

  private static podeCriar(model: EstablishmentProps): Validator {
    return Validator.init().join(
      Validator.campo('cnpjBasico', model.cnpjBasico)
        .required()
        .matches(/^\d{8}$/),
      Validator.campo('cnpjOrdem', model.cnpjOrdem)
        .required()
        .matches(/^\d{4}$/),
      Validator.campo('cnpjDv', model.cnpjDv)
        .required()
        .matches(/^\d{2}$/),
      Validator.campo('cnpj', model.cnpj)
        .required()
        .matches(/^\d{14}$/),
      Validator.campo(
        'partes do CNPJ',
        `${model.cnpjBasico}${model.cnpjOrdem}${model.cnpjDv}`,
      ).equals(model.cnpj),
    )
  }
}
