import { DomainValidationError } from '@/1-domain/errors/domain-validation-error'
import { Validator } from '@/1-domain/validators/validator'

export class Guard {
  static enforce(validator: Validator | null): void {
    const falhas = validator?.errors()
    if (!falhas?.length) return

    throw new DomainValidationError(falhas)
  }

  static notNull(campo: string, value: unknown) {
    Validator.campo(campo, value).notNull().validar()
  }
}
