import {
  BooleanRuleBuilder,
  DateRuleBuilder,
  NumberRuleBuilder,
  ObjectRuleBuilder,
  RuleBuilder,
  StringRuleBuilder,
} from '@/2-application/validators/builders'
import { DomainValidationError, ValidationError } from '@/1-domain/errors'
import { EnumLike, EnumRuleBuilder } from '@/2-application/validators/builders/enum-rule-builder'

export abstract class CommandValidatorBase<TCommand> {
  private readonly rules: Array<RuleBuilder<TCommand, unknown>> = []

  protected string(
    campo: string,
    value: (command: TCommand) => string | null | undefined,
  ): StringRuleBuilder<TCommand> {
    const rule = new StringRuleBuilder<TCommand>(campo, value)
    this.rules.push(rule)
    return rule
  }

  protected number(
    campo: string,
    value: (command: TCommand) => number | null | undefined,
  ): NumberRuleBuilder<TCommand> {
    const rule = new NumberRuleBuilder<TCommand>(campo, value)
    this.rules.push(rule)
    return rule
  }

  protected date(
    campo: string,
    value: (command: TCommand) => Date | string | null | undefined,
  ): DateRuleBuilder<TCommand> {
    const rule = new DateRuleBuilder<TCommand>(campo, value)
    this.rules.push(rule)
    return rule
  }

  protected boolean(
    campo: string,
    value: (command: TCommand) => boolean | null | undefined,
  ): BooleanRuleBuilder<TCommand> {
    const rule = new BooleanRuleBuilder<TCommand>(campo, value)
    this.rules.push(rule)
    return rule
  }

  protected object<TObject extends object>(
    campo: string,
    value: (command: TCommand) => TObject | null | undefined,
  ): ObjectRuleBuilder<TCommand, TObject> {
    const rule = new ObjectRuleBuilder<TCommand, TObject>(campo, value)
    this.rules.push(rule)
    return rule
  }

  protected enum<TEnum extends EnumLike>(
    campo: string,
    enumObj: TEnum,
    value: (
      command: TCommand,
    ) => TEnum[keyof TEnum] | number | string | null | undefined,
  ): EnumRuleBuilder<TCommand, TEnum> {
    const rule = new EnumRuleBuilder<TCommand, TEnum>(campo, value, enumObj)
    this.rules.push(rule)
    return rule
  }

  async validate(command: TCommand): Promise<void> {
    const falhas: ValidationError[] = []

    for (const rule of this.rules) {
      falhas.push(...(await rule.validate(command)))
    }

    if (falhas.length) {
      throw new DomainValidationError(falhas)
    }
  }

  protected hasValue(value: unknown): boolean {
    return typeof value === 'string'
      ? !!value.trim()
      : value !== null && value !== undefined
  }

  protected hasPositiveNumber(value: unknown): value is number {
    return typeof value === 'number' && Number.isFinite(value) && value > 0
  }

  protected hasNonNegativeNumber(value: unknown): value is number {
    return typeof value === 'number' && Number.isFinite(value) && value >= 0
  }
}
