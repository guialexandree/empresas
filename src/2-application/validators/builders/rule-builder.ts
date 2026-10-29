import { ValidationError } from '@/1-domain/errors'

export abstract class RuleBuilder<TCommand, TValue> {
  protected validators: Array<
    (command: TCommand) => Promise<string | null> | string | null
  > = []

  private condition?: (command: TCommand) => boolean

  constructor(
    protected readonly campo: string,
    protected readonly value: (command: TCommand) => TValue,
  ) {}

  when(condition: (command: TCommand) => boolean): this {
    this.condition = condition
    return this
  }

  must(
    predicate: (value: TValue, command: TCommand) => boolean,
    mensagem: string,
  ): this {
    this.validators.push((command) => {
      const ok = predicate(this.value(command), command)

      return ok ? null : mensagem
    })

    return this
  }

  mustAsync(
    predicate: (value: TValue, command: TCommand) => Promise<boolean>,
    mensagem: string,
  ): this {
    this.validators.push(async (command) => {
      const ok = await predicate(this.value(command), command)
      return ok ? null : mensagem
    })

    return this
  }

  mustExistAsync(
    exists: (value: TValue, command: TCommand) => Promise<boolean>,
    mensagem?: string,
  ): this {
    this.validators.push(async (command) => {
      const value = this.value(command)

      const ok = await exists(value, command)

      if (ok) return null

      return mensagem ?? `${this.campo} não foi encontrado.`
    })

    return this
  }

  async validate(command: TCommand): Promise<ValidationError[]> {
    if (this.condition && !this.condition(command)) {
      return []
    }

    const falhas: ValidationError[] = []

    for (const validator of this.validators) {
      const errorMessage = await validator(command)

      if (errorMessage) {
        falhas.push({
          propertyName: this.campo,
          errorMessage,
        })
      }
    }

    return falhas
  }
}
