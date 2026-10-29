import { BaseEntity } from '@/1-domain/interfaces/base-entity'
import { CompanyProps } from '@/1-domain/models/company.model'
import { Guard } from '@/1-domain/validators/guard'
import { Validator } from '@/1-domain/validators/validator'

export class Company extends BaseEntity<string> {
  private readonly _props: CompanyProps
  private constructor(props: CompanyProps) {
    super(props.cnpjBasico)
    this._props = props
  }

  static criar(model: CompanyProps): Company {
    Guard.enforce(Company.podeCriar(model))
    return new Company({ ...model, razaoSocial: model.razaoSocial.trim() })
  }

  static restaurar(props: CompanyProps): Company {
    return new Company({ ...props })
  }

  get razaoSocial(): string {
    return this._props.razaoSocial
  }

  get naturezaJuridica(): string | null | undefined {
    return this._props.naturezaJuridica
  }

  get qualificacaoResponsavel(): string | null | undefined {
    return this._props.qualificacaoResponsavel
  }

  get capitalSocial(): number | null | undefined {
    return this._props.capitalSocial
  }

  get porte(): string | null | undefined {
    return this._props.porte
  }

  get enteFederativoResponsavel(): string | null | undefined {
    return this._props.enteFederativoResponsavel
  }

  private static podeCriar(model: CompanyProps): Validator {
    return Validator.init().join(
      Validator.campo('cnpjBasico', model.cnpjBasico)
        .required()
        .matches(/^\d{8}$/),
      Validator.campo('razaoSocial', model.razaoSocial)
        .required()
        .maxLength(255),
      Validator.campo(
        'capitalSocial',
        model.capitalSocial,
      ).greaterThanOrEqualTo(0),
    )
  }
}
