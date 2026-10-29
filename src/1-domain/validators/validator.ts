import {
  DomainValidationError,
  ValidationError,
} from '@/1-domain/errors/domain-validation-error'

export class Validator {
  private falhas: ValidationError[] = []
  private validacoesAsync: Promise<void>[] = []
  private campoAtual?: string
  private valorAtual?: unknown

  private constructor() {}

  static init(): Validator {
    return new Validator()
  }

  static campo(campo: string, valor: unknown): Validator {
    return new Validator().campo(campo, valor)
  }

  campo(campo: string, valor: unknown): this {
    this.campoAtual = campo
    this.valorAtual = valor
    return this
  }

  join(...validators: Validator[]): this {
    for (const validator of validators) {
      this.falhas.push(...validator.errors())
    }

    return this
  }

  required(mensagem?: string): this {
    const valor = this.valorAtual

    if (
      valor === null ||
      valor === undefined ||
      (typeof valor === 'string' && !valor.trim())
    ) {
      this.adicionarFalha(mensagem ?? `${this.nomeCampo()} é obrigatório.`)
    }

    return this
  }

  isNull(mensagem: string): this {
    const valor = this.valorAtual

    if (valor !== null && valor !== undefined) {
      this.adicionarFalha(mensagem)
    }

    return this
  }

  notNull(mensagem?: string): this {
    if (this.valorAtual === null || this.valorAtual === undefined) {
      this.adicionarFalha(mensagem || `${this.campoAtual} é obrigatório.`)
    }

    return this
  }

  enumValid<TEnum extends Record<string, string | number>>(
    enumObj: TEnum,
    mensagem?: string,
  ): this {
    const valor = this.valorAtual

    if (valor === null || valor === undefined || valor === '') {
      return this
    }

    const valoresEnum = Object.values(enumObj)
    const valoresNumericos = valoresEnum.filter(
      (item): item is number => typeof item === 'number',
    )

    const enumEhNumerico = valoresNumericos.length > 0

    if (enumEhNumerico && !valoresNumericos.includes(Number(valor))) {
      this.adicionarFalha(mensagem ?? `${this.nomeCampo()} é inválido.`)
      return this
    }

    const valoresString = valoresEnum.filter(
      (item): item is string => typeof item === 'string',
    )
    if (typeof valor !== 'string' && typeof valor !== 'number') {
      this.adicionarFalha(mensagem ?? `${this.nomeCampo()} é inválido.`)
      return this
    }

    const valorString = `${valor}`.trim().toLowerCase()
    const valorExisteNoEnumString = valoresString.some(
      (item) => item.toLowerCase() === valorString,
    )

    if (!enumEhNumerico && !valorExisteNoEnumString) {
      this.adicionarFalha(mensagem ?? `${this.nomeCampo()} é inválido.`)
    }

    return this
  }

  maxLength(tamanho: number, mensagem?: string): this {
    const valor = this.valorAtual

    if (typeof valor === 'string' && valor.trim().length > tamanho) {
      this.adicionarFalha(
        mensagem ??
          `${this.nomeCampo()} deve ter no máximo ${tamanho} caracteres.`,
      )
    }

    return this
  }

  matches(pattern: RegExp, mensagem?: string): this {
    const valor = this.valorAtual
    if (typeof valor !== 'string' || !pattern.test(valor)) {
      this.adicionarFalha(mensagem ?? `${this.nomeCampo()} é inválido.`)
    }
    return this
  }

  equals(expected: unknown, mensagem?: string): this {
    if (this.valorAtual !== expected)
      this.adicionarFalha(mensagem ?? `${this.nomeCampo()} é inválido.`)
    return this
  }

  greaterThanOrEqualTo(
    minimo: number | null | undefined,
    mensagem?: string,
  ): this {
    const valor = this.valorAtual

    if (
      typeof valor === 'number' &&
      typeof minimo === 'number' &&
      valor < minimo
    ) {
      this.adicionarFalha(
        mensagem ?? `${this.nomeCampo()} deve ser maior ou igual a ${minimo}.`,
      )
    }

    return this
  }

  lessThanOrEqualTo(
    maximo: number | null | undefined,
    mensagem?: string,
  ): this {
    const valor = this.valorAtual

    if (
      typeof valor === 'number' &&
      typeof maximo === 'number' &&
      valor > maximo
    ) {
      this.adicionarFalha(
        mensagem ?? `${this.nomeCampo()} deve ser menor ou igual a ${maximo}.`,
      )
    }

    return this
  }

  minLength(tamanho: number, mensagem?: string): this {
    const valor = this.valorAtual

    if (typeof valor === 'string' && valor.trim().length < tamanho) {
      this.adicionarFalha(
        mensagem ??
          `${this.nomeCampo()} deve ter no mínimo ${tamanho} caracteres`,
      )
    }

    return this
  }

  true(mensagem: string): this {
    const valor = this.valorAtual

    if (valor !== true) {
      this.adicionarFalha(mensagem)
    }

    return this
  }

  false(mensagem: string): this {
    const valor = this.valorAtual

    if (valor !== false) {
      this.adicionarFalha(mensagem)
    }

    return this
  }

  exists(valor: boolean | Promise<boolean>, mensagem: string): this {
    this.validacoesAsync.push(
      Promise.resolve(valor).then((existe) => {
        if (existe) {
          this.adicionarFalha(mensagem)
        }
      }),
    )

    return this
  }

  notExists(valor: boolean | Promise<boolean>, mensagem: string): this {
    this.validacoesAsync.push(
      Promise.resolve(valor).then((existe) => {
        if (!existe) {
          this.adicionarFalha(mensagem)
        }
      }),
    )

    return this
  }

  errors(): ValidationError[] {
    return [...this.falhas]
  }

  validar(): void {
    if (this.falhas.length) {
      throw new DomainValidationError(this.falhas)
    }
  }

  async validarAsync(): Promise<void> {
    await Promise.all(this.validacoesAsync)
    this.validar()
  }

  private adicionarFalha(errorMessage: string): void {
    this.falhas.push({
      propertyName: this.campoAtual ?? '',
      errorMessage,
    })
  }

  private nomeCampo(): string {
    return this.campoAtual ?? 'Campo'
  }
}
