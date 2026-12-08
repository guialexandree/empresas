import { BasePublicadaEntity } from '@/3-infra/database/typeorm/entities/base-publicada.entity'
import { IQueryHandler, QueryHandler } from '@nestjs/cqrs'
import { ServiceUnavailableException } from '@nestjs/common'
import { IUnitOfWork } from '@/3-infra/database/unit-of-work'
import { GetEmpresaDto } from '@/2-application/empresa/queries/get-empresa/get-empresa.dto'
import { GetEmpresasFilters } from '@/2-application/empresa/queries/get-empresas/get-empresas.filters'
import { EmpresaEntity } from '@/3-infra/database/typeorm/entities/empresa.entity'
import { EstabelecimentoEntity } from '@/3-infra/database/typeorm/entities/estabelecimento.entity'
export class GetEmpresasQuery {
  constructor(public readonly filtros: GetEmpresasFilters) {}
}
@QueryHandler(GetEmpresasQuery)
export class GetEmpresasQueryHandler implements IQueryHandler<GetEmpresasQuery> {
  constructor(private readonly uow: IUnitOfWork) {}
  async execute(query: GetEmpresasQuery) {
    const { pagina, tamanhoPagina } = query.filtros
    const filters = query.filtros
    const published = await this.uow.manager
      .getRepository(BasePublicadaEntity)
      .findOneBy({ id: 1 })
    if (!published?.competencia)
      throw new ServiceUnavailableException('Nenhuma competência publicada')
    const builder = this.uow.manager
      .getRepository(EmpresaEntity)
      .createQueryBuilder('company')
      .where('company.competencia = :competencia', {
        competencia: published.competencia.trim(),
      })
    if (
      filters.cnpj ||
      filters.nomeFantasia ||
      filters.uf ||
      filters.ufsExcluidas ||
      filters.municipio ||
      filters.situacaoCadastral ||
      filters.cnaeFiscalPrincipal ||
      filters.cnaesExcluidos ||
      filters.identificadorMatrizFilial ||
      filters.dataAberturaInicial ||
      filters.dataAberturaFinal ||
      filters.possuiTelefone !== undefined ||
      filters.possuiEmail !== undefined
    )
      builder.innerJoin(
        EstabelecimentoEntity,
        'establishment',
        'establishment.competencia = company.competencia AND establishment.cnpj_basico = company.cnpj_basico',
      )
    if (filters.cnpj)
      builder.andWhere('establishment.cnpj = :cnpj', { cnpj: filters.cnpj })
    if (filters.cnpjBasico)
      builder.andWhere('company.cnpj_basico = :cnpjBasico', {
        cnpjBasico: filters.cnpjBasico,
      })
    if (filters.prefixoCnpjBasicoExcluido)
      builder.andWhere(
        'company.cnpj_basico NOT LIKE :prefixoCnpjBasicoExcluido',
        {
          prefixoCnpjBasicoExcluido: `${filters.prefixoCnpjBasicoExcluido}%`,
        },
      )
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
    if (filters.ufsExcluidas)
      builder.andWhere(
        '(establishment.uf IS NULL OR establishment.uf NOT IN (:...ufsExcluidas))',
        {
          ufsExcluidas: Array.isArray(filters.ufsExcluidas)
            ? filters.ufsExcluidas
            : [filters.ufsExcluidas],
        },
      )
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
    if (filters.cnaesExcluidos)
      builder.andWhere(
        '(establishment.cnae_fiscal_principal IS NULL OR establishment.cnae_fiscal_principal NOT IN (:...cnaesExcluidos))',
        {
          cnaesExcluidos: Array.isArray(filters.cnaesExcluidos)
            ? filters.cnaesExcluidos
            : [filters.cnaesExcluidos],
        },
      )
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
    const count = await builder
      .clone()
      .select('COUNT(DISTINCT company.cnpj_basico)', 'total')
      .getRawOne<{ total: string }>()
    const rows = await builder
      .distinctOn(['company.cnpj_basico'])
      .orderBy('company.cnpj_basico')
      .limit(tamanhoPagina)
      .offset((pagina - 1) * tamanhoPagina)
      .getMany()
    return {
      lista: rows.map((row) => new GetEmpresaDto().mapTo(row)),
      pagina,
      tamanhoPagina,
      totalRegistros: Number(count?.total ?? 0),
    }
  }
}
