import { RuleBuilder } from '@/2-application/validators/builders/rule-builder'

export type EnumLike = Record<string, string | number>
export type EnumValue = string | number | null | undefined

export class EnumRuleBuilder<
  TCommand,
  TEnum extends EnumLike,
> extends RuleBuilder<TCommand, EnumValue> {
  constructor(
    campo: string,
    value: (command: TCommand) => EnumValue,
    private readonly enumObj: TEnum,
  ) {
    super(campo, value)
  }
  valid(mensagem?: string): this {
    return this.must(
      (value) => {
        if (value === null || value === undefined || value === '') {
          return true
        }

        const valores = Object.values(this.enumObj).filter(
          (item) => typeof item === 'string' || typeof item === 'number',
        )

        return valores.includes(value)
      },
      mensagem ?? `${this.campo} é inválido.`,
    )
  }
}
