import { ObjectLiteral, SelectQueryBuilder } from 'typeorm'
import { Filters } from '@/2-application/shared/queries/catalog-filters'

export function applyCatalogFilters<T extends ObjectLiteral>(
  builder: SelectQueryBuilder<T>,
  filters: Filters,
): SelectQueryBuilder<T> {
  if (filters.cnpj)
    builder.andWhere('establishment.cnpj = :cnpj', { cnpj: filters.cnpj })
  if (filters.cnpjBasico)
    builder.andWhere('company.cnpj_basico = :cnpjBasico', {
      cnpjBasico: filters.cnpjBasico,
    })
  if (filters.razaoSocial)
    builder.andWhere("company.razao_social ILIKE :razaoSocial ESCAPE '\\'", {
      razaoSocial: `%${String(filters.razaoSocial).replace(/[\\%_]/g, '\\$&')}%`,
    })
  if (filters.nomeFantasia)
    builder.andWhere(
      "establishment.nome_fantasia ILIKE :nomeFantasia ESCAPE '\\'",
      {
        nomeFantasia: `%${String(filters.nomeFantasia).replace(/[\\%_]/g, '\\$&')}%`,
      },
    )
  if (filters.porte)
    builder.andWhere('company.porte IN (:...porte)', {
      porte: Array.isArray(filters.porte) ? filters.porte : [filters.porte],
    })
  if (filters.uf)
    builder.andWhere('establishment.uf IN (:...uf)', {
      uf: Array.isArray(filters.uf) ? filters.uf : [filters.uf],
    })
  if (filters.municipio)
    builder.andWhere('establishment.municipio IN (:...municipio)', {
      municipio: Array.isArray(filters.municipio)
        ? filters.municipio
        : [filters.municipio],
    })
  if (filters.situacaoCadastral)
    builder.andWhere('establishment.situacao_cadastral IN (:...situacao)', {
      situacao: Array.isArray(filters.situacaoCadastral)
        ? filters.situacaoCadastral
        : [filters.situacaoCadastral],
    })
  if (filters.cnaeFiscalPrincipal)
    builder.andWhere('establishment.cnae_fiscal_principal IN (:...cnae)', {
      cnae: Array.isArray(filters.cnaeFiscalPrincipal)
        ? filters.cnaeFiscalPrincipal
        : [filters.cnaeFiscalPrincipal],
    })
  if (filters.identificadorMatrizFilial)
    builder.andWhere(
      'establishment.identificador_matriz_filial IN (:...matrizFilial)',
      {
        matrizFilial: Array.isArray(filters.identificadorMatrizFilial)
          ? filters.identificadorMatrizFilial
          : [filters.identificadorMatrizFilial],
      },
    )
  if (filters.dataAberturaInicial)
    builder.andWhere('establishment.data_inicio_atividade >= :dataInicial', {
      dataInicial: filters.dataAberturaInicial,
    })
  if (filters.dataAberturaFinal)
    builder.andWhere('establishment.data_inicio_atividade <= :dataFinal', {
      dataFinal: filters.dataAberturaFinal,
    })
  if (filters.capitalSocialMinimo !== undefined)
    builder.andWhere('company.capital_social >= :capitalMinimo', {
      capitalMinimo: filters.capitalSocialMinimo,
    })
  if (filters.capitalSocialMaximo !== undefined)
    builder.andWhere('company.capital_social <= :capitalMaximo', {
      capitalMaximo: filters.capitalSocialMaximo,
    })
  if (filters.possuiTelefone !== undefined)
    builder.andWhere(
      `COALESCE(NULLIF(establishment.telefone1,''),NULLIF(establishment.telefone2,'')) IS ${filters.possuiTelefone ? 'NOT ' : ''}NULL`,
    )
  if (filters.possuiEmail !== undefined)
    builder.andWhere(
      `NULLIF(establishment.correio_eletronico,'') IS ${filters.possuiEmail ? 'NOT ' : ''}NULL`,
    )
  return builder
}
