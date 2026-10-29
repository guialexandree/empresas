import { RuleBuilder } from '@/2-application/validators/builders/rule-builder'

export class BooleanRuleBuilder<TCommand> extends RuleBuilder<
  TCommand,
  boolean | null | undefined
> {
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

  true(mensagem?: string): this {
    this.validators.push((command) => {
      const valor = this.value(command)

      if (valor !== true) {
        return mensagem ?? `${this.campo} deve ser verdadeiro.`
      }

      return null
    })

    return this
  }

  false(mensagem?: string): this {
    this.validators.push((command) => {
      const valor = this.value(command)

      if (valor !== false) {
        return mensagem ?? `${this.campo} deve ser falso.`
      }

      return null
    })

    return this
  }
}
