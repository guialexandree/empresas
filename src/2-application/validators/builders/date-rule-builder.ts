import { RuleBuilder } from '@/2-application/validators/builders/rule-builder'

export class DateRuleBuilder<TCommand> extends RuleBuilder<
  TCommand,
  Date | string | null | undefined
> {
  required(mensagem?: string): this {
    this.validators.push((command) => {
      const valor = this.value(command)

      if (!valor) {
        return mensagem ?? `${this.campo} é obrigatório.`
      }

      return null
    })

    return this
  }

  notFuture(mensagem?: string): this {
    this.validators.push((command) => {
      const valor = this.value(command)

      if (!valor) {
        return null
      }

      const data = valor instanceof Date ? valor : new Date(valor)

      if (data.getTime() > Date.now()) {
        return mensagem ?? `${this.campo} não pode ser uma data futura.`
      }

      return null
    })

    return this
  }

  future(mensagem?: string): this {
    this.validators.push((command) => {
      const valor = this.value(command)

      if (!valor) {
        return null
      }

      const data = valor instanceof Date ? valor : new Date(valor)

      if (data.getTime() <= Date.now()) {
        return mensagem ?? `${this.campo} deve ser uma data futura.`
      }

      return null
    })

    return this
  }
}
