import { Filters } from '@/2-application/shared/queries/catalog-filters'

export interface SqlSpec {
  sql: string
  params: unknown[]
}

type Mode = 'official' | 'effective'
const official: Record<string, string> = {
  cnpj: 'e.cnpj',
  cnpjBasico: 'e.cnpj_basico',
  porte: 'c.porte',
  uf: 'e.uf',
  municipio: 'e.municipio',
  situacaoCadastral: 'e.situacao_cadastral',
  cnaeFiscalPrincipal: 'e.cnae_fiscal_principal',
  identificadorMatrizFilial: 'e.identificador_matriz_filial',
  razaoSocial: 'c.razao_social',
  nomeFantasia: 'e.nome_fantasia',
  dataAberturaInicial: 'e.data_inicio_atividade',
  dataAberturaFinal: 'e.data_inicio_atividade',
  capitalSocialMinimo: 'c.capital_social',
  capitalSocialMaximo: 'c.capital_social',
  possuiTelefone: `COALESCE(NULLIF(e.telefone1,''),NULLIF(e.telefone2,''))`,
  possuiEmail: `NULLIF(e.correio_eletronico,'')`,
}
const effective: Record<string, string> = {
  cnpj: 's.cnpj',
  cnpjBasico: 's.cnpj_basico',
  porte: "cv.data->>'porte'",
  uf: "sv.data->>'uf'",
  municipio: "sv.data->>'municipio'",
  situacaoCadastral: "sv.data->>'situacao_cadastral'",
  cnaeFiscalPrincipal: "sv.data->>'cnae_fiscal_principal'",
  identificadorMatrizFilial: "sv.data->>'identificador_matriz_filial'",
  razaoSocial: "cv.data->>'razao_social'",
  nomeFantasia: "sv.data->>'nome_fantasia'",
  dataAberturaInicial: "(sv.data->>'data_inicio_atividade')::date",
  dataAberturaFinal: "(sv.data->>'data_inicio_atividade')::date",
  capitalSocialMinimo: "(cv.data->>'capital_social')::numeric",
  capitalSocialMaximo: "(cv.data->>'capital_social')::numeric",
  possuiTelefone: `COALESCE(NULLIF(sv.data->>'telefone1',''),NULLIF(sv.data->>'telefone2',''))`,
  possuiEmail: `NULLIF(sv.data->>'correio_eletronico','')`,
}
const listKeys = new Set([
  'porte',
  'uf',
  'municipio',
  'situacaoCadastral',
  'cnaeFiscalPrincipal',
  'identificadorMatrizFilial',
])

export function buildSelection(
  competencia: string,
  filters: Filters,
  days: number | null = null,
  reference = new Date(),
): SqlSpec {
  const params: unknown[] = [competencia]
  const predicates: Array<{ key: string; parameter: string }> = []
  for (const [key, value] of Object.entries(filters)) {
    if (key === 'possuiTelefone' || key === 'possuiEmail') {
      predicates.push({ key, parameter: value ? 'true' : 'false' })
      continue
    }
    const parameterValue =
      key === 'razaoSocial' || key === 'nomeFantasia'
        ? `%${String(value).replace(/[\\%_]/g, '\\$&')}%`
        : listKeys.has(key)
          ? Array.isArray(value)
            ? value
            : [value]
          : value
    params.push(parameterValue)
    predicates.push({ key, parameter: `$${params.length}` })
  }
  let history = ''
  if (days !== null) {
    params.push(reference.toISOString())
    const ref = `$${params.length}`
    params.push(days)
    const interval = `$${params.length}`
    history = `NOT EXISTS (SELECT 1 FROM exportacao_itens ei JOIN exportacoes ex ON ex.id=ei.exportacao_id
      WHERE ei.cnpj={cnpj} AND ex.status='COMPLETED'
      AND ei.exportado_em >= ${ref}::timestamptz - (${interval}::int * interval '1 day')
      AND ei.exportado_em <= ${ref}::timestamptz)`
  }
  const render = (mode: Mode, cnpj: string) => {
    const map = mode === 'official' ? official : effective
    const where = predicates.map(({ key, parameter }) => {
      const column = map[key]
      if (key === 'possuiTelefone' || key === 'possuiEmail')
        return `${column} IS ${parameter === 'true' ? 'NOT ' : ''}NULL`
      if (key === 'razaoSocial' || key === 'nomeFantasia')
        return `${column} ILIKE ${parameter} ESCAPE '\\'`
      if (key === 'dataAberturaInicial')
        return `${column} >= ${parameter}::date`
      if (key === 'dataAberturaFinal') return `${column} <= ${parameter}::date`
      if (key === 'capitalSocialMinimo')
        return `${column} >= ${parameter}::numeric`
      if (key === 'capitalSocialMaximo')
        return `${column} <= ${parameter}::numeric`
      if (listKeys.has(key)) return `${column} = ANY(${parameter}::text[])`
      return `${column} = ${parameter}`
    })
    if (history) where.push(history.replace('{cnpj}', cnpj))
    return where.length ? ` AND ${where.join(' AND ')}` : ''
  }
  const officialRows = `
    SELECT e.cnpj, to_jsonb(e)-'competencia' AS establishment,
      to_jsonb(c)-'competencia' AS company
    FROM estabelecimentos e
    JOIN empresas c ON c.competencia=e.competencia AND c.cnpj_basico=e.cnpj_basico
    WHERE e.competencia=$1
      AND NOT EXISTS (SELECT 1 FROM estabelecimento_local el WHERE el.cnpj=e.cnpj)
      AND NOT EXISTS (SELECT 1 FROM empresa_local cl WHERE cl.cnpj_basico=e.cnpj_basico)
      ${render('official', 'e.cnpj')}`
  const overriddenRows = `
    SELECT e.cnpj, sv.data AS establishment, cv.data AS company
    FROM estabelecimentos e
    JOIN empresas c ON c.competencia=e.competencia AND c.cnpj_basico=e.cnpj_basico
    LEFT JOIN estabelecimento_local el ON el.cnpj=e.cnpj
    LEFT JOIN empresa_local cl ON cl.cnpj_basico=e.cnpj_basico
    CROSS JOIN LATERAL (SELECT (to_jsonb(e)-'competencia') || COALESCE(el.dados,'{}'::jsonb) AS data) sv
    CROSS JOIN LATERAL (SELECT (to_jsonb(c)-'competencia') || COALESCE(cl.dados,'{}'::jsonb) AS data) cv
    CROSS JOIN LATERAL (SELECT e.cnpj,e.cnpj_basico) s
    WHERE e.competencia=$1 AND (el.cnpj IS NOT NULL OR cl.cnpj_basico IS NOT NULL)
      ${render('effective', 'e.cnpj')}`
  const localRows = `
    SELECT el.cnpj, sv.data AS establishment, cv.data AS company
    FROM estabelecimento_local el
    LEFT JOIN estabelecimentos e ON e.competencia=$1 AND e.cnpj=el.cnpj
    LEFT JOIN empresas c ON c.competencia=$1 AND c.cnpj_basico=el.cnpj_basico
    LEFT JOIN empresa_local cl ON cl.cnpj_basico=el.cnpj_basico
    CROSS JOIN LATERAL (SELECT el.dados || jsonb_build_object('cnpj',el.cnpj,'cnpj_basico',el.cnpj_basico) AS data) sv
    CROSS JOIN LATERAL (SELECT (COALESCE(to_jsonb(c)-'competencia','{}'::jsonb) || COALESCE(cl.dados,'{}'::jsonb)) || jsonb_build_object('cnpj_basico',el.cnpj_basico) AS data) cv
    CROSS JOIN LATERAL (SELECT el.cnpj,el.cnpj_basico) s
    WHERE e.cnpj IS NULL AND (c.cnpj_basico IS NOT NULL OR cl.cnpj_basico IS NOT NULL)
      ${render('effective', 'el.cnpj')}`
  return {
    sql: `SELECT s.cnpj,s.establishment,s.company FROM (
      ${officialRows} UNION ALL ${overriddenRows} UNION ALL ${localRows}
    ) s`,
    params,
  }
}
