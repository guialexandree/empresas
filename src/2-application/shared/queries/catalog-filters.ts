import { BadRequestException } from '@nestjs/common'

export const filterKeys = [
  'cnpj',
  'cnpjBasico',
  'razaoSocial',
  'nomeFantasia',
  'porte',
  'uf',
  'municipio',
  'situacaoCadastral',
  'cnaeFiscalPrincipal',
  'identificadorMatrizFilial',
  'dataAberturaInicial',
  'dataAberturaFinal',
  'capitalSocialMinimo',
  'capitalSocialMaximo',
  'possuiTelefone',
  'possuiEmail',
] as const
export type Filters = Partial<
  Record<(typeof filterKeys)[number], string | string[] | boolean | number>
>
const codeLengths: Record<string, number> = {
  cnpj: 14,
  cnpjBasico: 8,
  uf: 2,
  municipio: 4,
  cnaeFiscalPrincipal: 7,
  identificadorMatrizFilial: 1,
}
const listKeys = new Set([
  'porte',
  'situacaoCadastral',
  'cnaeFiscalPrincipal',
  'uf',
  'municipio',
  'identificadorMatrizFilial',
])

export function parseFilters(raw: unknown): Filters {
  if (raw == null) return {}
  if (typeof raw !== 'object' || Array.isArray(raw))
    throw new BadRequestException('Filtros inválidos')
  const filters: Filters = {}
  for (const [key, value] of Object.entries(raw)) {
    if (value === undefined) continue
    if (!(filterKeys as readonly string[]).includes(key))
      throw new BadRequestException(`Filtro desconhecido: ${key}`)
    if (key === 'possuiTelefone' || key === 'possuiEmail') {
      if (value !== true && value !== false)
        throw new BadRequestException(`${key} deve ser booleano`)
    } else if (key.startsWith('capitalSocial')) {
      if (typeof value !== 'number' || !Number.isFinite(value) || value < 0)
        throw new BadRequestException(`${key} inválido`)
    } else if (key.startsWith('dataAbertura')) {
      if (
        typeof value !== 'string' ||
        !/^\d{4}-\d{2}-\d{2}$/.test(value) ||
        Number.isNaN(Date.parse(value))
      )
        throw new BadRequestException(`${key} inválido`)
    } else if (listKeys.has(key)) {
      const values = Array.isArray(value) ? value : [value]
      if (
        !values.length ||
        values.length > 100 ||
        values.some((v) => typeof v !== 'string' || !v || v.length > 16)
      )
        throw new BadRequestException(`${key} inválido`)
    } else if (
      typeof value !== 'string' ||
      !value.trim() ||
      value.length > 200
    ) {
      throw new BadRequestException(`${key} inválido`)
    }
    if (codeLengths[key]) {
      const values = Array.isArray(value) ? value : [value]
      if (
        values.some(
          (v) =>
            typeof v !== 'string' ||
            v.length !== codeLengths[key] ||
            (key !== 'uf' && !/^\d+$/.test(v)),
        )
      )
        throw new BadRequestException(`${key} inválido`)
    }
    ;(filters as Record<string, unknown>)[key] = value
  }
  return filters
}

export function parseDays(value: unknown): number | null {
  if (value == null) return null
  if (typeof value !== 'number' || !Number.isSafeInteger(value) || value < 1)
    throw new BadRequestException(
      'excludeExportedWithinDays deve ser inteiro positivo',
    )
  return value
}

export function parsePage(
  page: unknown,
  size: unknown,
): { pagina: number; tamanhoPagina: number } {
  const pagina = page == null ? 1 : Number(page)
  const tamanho = size == null ? 20 : Number(size)
  if (
    !Number.isSafeInteger(pagina) ||
    pagina < 1 ||
    !Number.isSafeInteger(tamanho) ||
    tamanho < 1 ||
    tamanho > 100
  )
    throw new BadRequestException('Paginação inválida')
  return { pagina, tamanhoPagina: tamanho }
}
