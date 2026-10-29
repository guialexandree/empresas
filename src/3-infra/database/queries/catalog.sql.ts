import { ServiceUnavailableException } from '@nestjs/common'
import { EntityManager } from 'typeorm'
import { Filters } from '@/2-application/shared/queries/catalog-filters'
import { buildSelection, SqlSpec } from '@/3-infra/database/queries/build-selection'

export const companyCte = `companies AS (
  SELECT e.cnpj_basico, (to_jsonb(e)-'competencia') || COALESCE(l.dados,'{}'::jsonb) AS data
  FROM empresas e LEFT JOIN empresa_local l ON l.cnpj_basico=e.cnpj_basico
  WHERE e.competencia=$1
  UNION ALL
  SELECT l.cnpj_basico,l.dados || jsonb_build_object('cnpj_basico',l.cnpj_basico)
  FROM empresa_local l WHERE NOT EXISTS
    (SELECT 1 FROM empresas e WHERE e.competencia=$1 AND e.cnpj_basico=l.cnpj_basico)
)`
export const establishmentCte = `establishments AS (
  SELECT e.cnpj,e.cnpj_basico,(to_jsonb(e)-'competencia') || COALESCE(l.dados,'{}'::jsonb) AS data
  FROM estabelecimentos e LEFT JOIN estabelecimento_local l ON l.cnpj=e.cnpj
  WHERE e.competencia=$1
  UNION ALL
  SELECT l.cnpj,l.cnpj_basico,l.dados || jsonb_build_object('cnpj',l.cnpj,'cnpj_basico',l.cnpj_basico)
  FROM estabelecimento_local l WHERE NOT EXISTS
    (SELECT 1 FROM estabelecimentos e WHERE e.competencia=$1 AND e.cnpj=l.cnpj)
)`

export async function getPublishedCompetence(
  manager: EntityManager,
): Promise<string> {
  const [row] = await manager.query(
    `SELECT competencia FROM base_publicada WHERE id=1`,
  )
  if (!row?.competencia)
    throw new ServiceUnavailableException('Nenhuma competência publicada')
  return row.competencia.trim()
}

export function buildCompanyListSql(
  competencia: string,
  filters: Filters,
): {
  select: SqlSpec
  count: SqlSpec
} {
  const establishmentFilters = [
    'cnpj',
    'nomeFantasia',
    'uf',
    'municipio',
    'situacaoCadastral',
    'cnaeFiscalPrincipal',
    'identificadorMatrizFilial',
    'dataAberturaInicial',
    'dataAberturaFinal',
    'possuiTelefone',
    'possuiEmail',
  ]
  if (establishmentFilters.some((key) => key in filters)) {
    const selection = buildSelection(competencia, filters)
    return {
      select: {
        sql: `SELECT DISTINCT ON (company->>'cnpj_basico') company AS data
        FROM (${selection.sql}) x ORDER BY company->>'cnpj_basico'`,
        params: selection.params,
      },
      count: {
        sql: `SELECT count(DISTINCT company->>'cnpj_basico')::bigint AS total
        FROM (${selection.sql}) x`,
        params: selection.params,
      },
    }
  }
  const params: unknown[] = [competencia]
  const where: string[] = []
  if (filters.cnpjBasico) {
    params.push(filters.cnpjBasico)
    where.push(`cnpj_basico=$${params.length}`)
  }
  if (filters.razaoSocial) {
    params.push(`%${String(filters.razaoSocial).replace(/[\\%_]/g, '\\$&')}%`)
    where.push(`data->>'razao_social' ILIKE $${params.length} ESCAPE '\\'`)
  }
  if (filters.porte) {
    params.push(Array.isArray(filters.porte) ? filters.porte : [filters.porte])
    where.push(`data->>'porte'=ANY($${params.length}::text[])`)
  }
  if (filters.capitalSocialMinimo !== undefined) {
    params.push(filters.capitalSocialMinimo)
    where.push(
      `(data->>'capital_social')::numeric >= $${params.length}::numeric`,
    )
  }
  if (filters.capitalSocialMaximo !== undefined) {
    params.push(filters.capitalSocialMaximo)
    where.push(
      `(data->>'capital_social')::numeric <= $${params.length}::numeric`,
    )
  }
  const sql = `WITH ${companyCte} SELECT cnpj_basico,data FROM companies ${where.length ? `WHERE ${where.join(' AND ')}` : ''}`
  return {
    select: { sql: `${sql} ORDER BY cnpj_basico`, params },
    count: { sql: `SELECT count(*)::bigint AS total FROM (${sql}) x`, params },
  }
}
