import { DomainError } from '@/1-domain/errors/domain-error'

export interface ValidationError {
  propertyName: string
  errorMessage: string
}

export class DomainValidationError extends DomainError {
  constructor(
    public readonly falhas: ValidationError[],
    message = 'Erro de validação',
  ) {
    super(message, 'DOMAIN_VALIDATION')
  }
}
