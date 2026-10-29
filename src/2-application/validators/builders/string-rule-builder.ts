import { RuleBuilder } from '@/2-application/validators/builders/rule-builder'

export class StringRuleBuilder<TCommand> extends RuleBuilder<
  TCommand,
  string | null | undefined
> {
  notEmpty(mensagem?: string): this {
    this.validators.push((command) => {
      const valor = this.value(command)

      if (!valor?.trim()) {
        return mensagem ?? `${this.campo} é obrigatório.`
      }

      return null
    })

    return this
  }

  minLength(tamanho: number, mensagem?: string): this {
    this.validators.push((command) => {
      const valor = this.value(command)

      if (valor && valor.trim().length < tamanho) {
        return (
          mensagem ?? `${this.campo} deve ter no mínimo ${tamanho} caracteres.`
        )
      }

      return null
    })

    return this
  }

  maxLength(tamanho: number, mensagem?: string): this {
    this.validators.push((command) => {
      const valor = this.value(command)

      if (valor && valor.trim().length > tamanho) {
        return (
          mensagem ?? `${this.campo} deve ter no máximo ${tamanho} caracteres.`
        )
      }

      return null
    })

    return this
  }

  phoneNumber(mensagem?: string): this {
    this.validators.push((command) => {
      const valor = this.value(command)?.trim()

      if (!valor) {
        return null
      }

      const formatoValido = /^(?:\d{2}|\(\d{2}\))\s?9\d{4}-?\d{4}$/.test(valor)

      if (!formatoValido) {
        return mensagem ?? `${this.campo} deve estar no formato DDD 9XXXX-XXXX.`
      }

      return null
    })

    return this
  }
}
