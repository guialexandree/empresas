import { RuleBuilder } from '@/2-application/validators/builders/rule-builder'

export class NumberRuleBuilder<TCommand> extends RuleBuilder<
  TCommand,
  number | null | undefined
> {
  notAuthorized(mensagem?: string): this {
    this.validators.push((command) => {
      const valor = this.value(command)

      if (valor === null || valor === undefined || valor <= 0) {
        return mensagem ?? 'Usuário não autenticado.'
      }

      return null
    })

    return this
  }

  required(mensagem?: string): this {
    this.validators.push((command) => {
      const valor = this.value(command)

      if (valor === null || valor === undefined) {
        return mensagem ?? `${this.campo} é obrigatório.`
      }

      return null
    })

    return this
  }

  integer(mensagem?: string): this {
    this.validators.push((command) => {
      const valor = this.value(command)

      if (valor !== null && valor !== undefined && !Number.isInteger(valor)) {
        return mensagem ?? `${this.campo} deve ser um número inteiro.`
      }

      return null
    })

    return this
  }

  greaterThan(minimo: number, mensagem?: string): this {
    this.validators.push((command) => {
      const valor = this.value(command)

      if (valor !== null && valor !== undefined && valor <= minimo) {
        return mensagem ?? `${this.campo} deve ser maior que ${minimo}.`
      }

      return null
    })

    return this
  }

  greaterThanOrEqualTo(minimo: number, mensagem?: string): this {
    this.validators.push((command) => {
      const valor = this.value(command)

      if (valor !== null && valor !== undefined && valor < minimo) {
        return mensagem ?? `${this.campo} deve ser maior ou igual a ${minimo}.`
      }

      return null
    })

    return this
  }

  greaterThanField(
    otherFieldName: string,
    other: (command: TCommand) => number | null | undefined,
    mensagem?: string,
  ): this {
    this.validators.push((command) => {
      const valor = this.value(command)
      const outroValor = other(command)

      if (
        valor !== null &&
        valor !== undefined &&
        outroValor !== null &&
        outroValor !== undefined &&
        valor <= outroValor
      ) {
        return mensagem ?? `${this.campo} deve ser maior que ${otherFieldName}.`
      }

      return null
    })

    return this
  }

  lessThanField(
    otherFieldName: string,
    other: (command: TCommand) => number | null | undefined,
    mensagem?: string,
  ): this {
    this.validators.push((command) => {
      const valor = this.value(command)
      const outroValor = other(command)

      if (
        valor !== null &&
        valor !== undefined &&
        outroValor !== null &&
        outroValor !== undefined &&
        valor >= outroValor
      ) {
        return mensagem ?? `${this.campo} deve ser menor que ${otherFieldName}.`
      }

      return null
    })

    return this
  }

  lessThanOrEqualToField(
    otherFieldName: string,
    other: (command: TCommand) => number | null | undefined,
    mensagem?: string,
  ): this {
    this.validators.push((command) => {
      const valor = this.value(command)
      const outroValor = other(command)

      if (
        valor !== null &&
        valor !== undefined &&
        outroValor !== null &&
        outroValor !== undefined &&
        valor > outroValor
      ) {
        return (
          mensagem ??
          `${this.campo} deve ser menor ou igual a ${otherFieldName}.`
        )
      }

      return null
    })

    return this
  }
}
