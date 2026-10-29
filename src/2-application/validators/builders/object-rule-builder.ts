import { RuleBuilder } from '@/2-application/validators/builders/rule-builder'

export class ObjectRuleBuilder<
  TCommand,
  TObject extends object,
> extends RuleBuilder<TCommand, TObject | null | undefined> {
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

  notEmpty(mensagem?: string): this {
    this.validators.push((command) => {
      const valor = this.value(command)

      if (
        valor === null ||
        valor === undefined ||
        Object.keys(valor).length === 0
      ) {
        return mensagem ?? `${this.campo} não pode ser vazio.`
      }

      return null
    })

    return this
  }
}
