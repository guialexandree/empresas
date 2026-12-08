import { BasePublicadaEntity } from '@/3-infra/database/typeorm/entities/base-publicada.entity'
import { IQueryHandler, QueryHandler } from '@nestjs/cqrs'
import { ServiceUnavailableException } from '@nestjs/common'
import { IUnitOfWork } from '@/3-infra/database/unit-of-work'
import { FiltrosExportacaoDto } from '@/2-application/exportacao/queries/get-previa-exportacao/get-previa-exportacao.dto'
import { EmpresaEntity } from '@/3-infra/database/typeorm/entities/empresa.entity'
import { EstabelecimentoEntity } from '@/3-infra/database/typeorm/entities/estabelecimento.entity'
import { StatusExportacao } from '@/1-domain/models/status-exportacao.enum'

export class GetPreviaExportacaoQuery {
  constructor(
    public readonly filters: FiltrosExportacaoDto,
    public readonly days: number | null,
    public readonly reference: Date = new Date(),
  ) {}
}

@QueryHandler(GetPreviaExportacaoQuery)
export class GetPreviaExportacaoQueryHandler implements IQueryHandler<GetPreviaExportacaoQuery> {
  constructor(private readonly uow: IUnitOfWork) {}

  async execute(query: GetPreviaExportacaoQuery) {
    const published = await this.uow.manager
      .getRepository(BasePublicadaEntity)
      .findOneBy({ id: 1 })
    if (!published?.competencia) {
      throw new ServiceUnavailableException('Nenhuma competência publicada')
    }

    const competencia = published.competencia.trim()
    const builder = this.uow.manager
      .getRepository(EstabelecimentoEntity)
      .createQueryBuilder('establishment')
      .innerJoin(
        EmpresaEntity,
        'company',
        'company.competencia = establishment.competencia AND company.cnpj_basico = establishment.cnpj_basico',
      )
      .where('establishment.competencia = :competencia', { competencia })

    const filters = query.filters

    if (filters.cnpj) {
      builder.andWhere('establishment.cnpj = :cnpj', { cnpj: filters.cnpj })
    }

    if (filters.cnpjBasico) {
      builder.andWhere('company.cnpj_basico = :cnpjBasico', {
        cnpjBasico: filters.cnpjBasico,
      })
    }

    if (filters.prefixoCnpjBasicoExcluido) {
      builder.andWhere(
        'company.cnpj_basico NOT LIKE :prefixoCnpjBasicoExcluido',
        {
          prefixoCnpjBasicoExcluido: `${filters.prefixoCnpjBasicoExcluido}%`,
        },
      )
    }

    if (filters.razaoSocial) {
      builder.andWhere("company.razao_social ILIKE :razaoSocial ESCAPE '\\'", {
        razaoSocial: `%${String(filters.razaoSocial).replace(/[\\%_]/g, '\\$&')}%`,
      })
    }

    if (filters.nomeFantasia) {
      builder.andWhere(
        "establishment.nome_fantasia ILIKE :nomeFantasia ESCAPE '\\'",
        {
          nomeFantasia: `%${String(filters.nomeFantasia).replace(/[\\%_]/g, '\\$&')}%`,
        },
      )
    }

    if (filters.porte) {
      builder.andWhere('company.porte IN (:...porte)', {
        porte: Array.isArray(filters.porte) ? filters.porte : [filters.porte],
      })
    }

    if (filters.uf) {
      builder.andWhere('establishment.uf IN (:...uf)', {
        uf: Array.isArray(filters.uf) ? filters.uf : [filters.uf],
      })
    }

    if (filters.ufsExcluidas) {
      builder.andWhere(
        '(establishment.uf IS NULL OR establishment.uf NOT IN (:...ufsExcluidas))',
        {
          ufsExcluidas: Array.isArray(filters.ufsExcluidas)
            ? filters.ufsExcluidas
            : [filters.ufsExcluidas],
        },
      )
    }

    if (filters.municipio) {
      builder.andWhere('establishment.municipio IN (:...municipio)', {
        municipio: Array.isArray(filters.municipio)
          ? filters.municipio
          : [filters.municipio],
      })
    }

    if (filters.situacaoCadastral) {
      builder.andWhere('establishment.situacao_cadastral IN (:...situacao)', {
        situacao: Array.isArray(filters.situacaoCadastral)
          ? filters.situacaoCadastral
          : [filters.situacaoCadastral],
      })
    }

    if (filters.cnaeFiscalPrincipal) {
      builder.andWhere('establishment.cnae_fiscal_principal IN (:...cnae)', {
        cnae: Array.isArray(filters.cnaeFiscalPrincipal)
          ? filters.cnaeFiscalPrincipal
          : [filters.cnaeFiscalPrincipal],
      })
    }

    if (filters.cnaesExcluidos) {
      builder.andWhere(
        '(establishment.cnae_fiscal_principal IS NULL OR establishment.cnae_fiscal_principal NOT IN (:...cnaesExcluidos))',
        {
          cnaesExcluidos: Array.isArray(filters.cnaesExcluidos)
            ? filters.cnaesExcluidos
            : [filters.cnaesExcluidos],
        },
      )
    }

    if (filters.identificadorMatrizFilial) {
      builder.andWhere(
        'establishment.identificador_matriz_filial IN (:...matrizFilial)',
        {
          matrizFilial: Array.isArray(filters.identificadorMatrizFilial)
            ? filters.identificadorMatrizFilial
            : [filters.identificadorMatrizFilial],
        },
      )
    }

    if (filters.dataAberturaInicial) {
      builder.andWhere('establishment.data_inicio_atividade >= :dataInicial', {
        dataInicial: filters.dataAberturaInicial,
      })
    }

    if (filters.dataAberturaFinal) {
      builder.andWhere('establishment.data_inicio_atividade <= :dataFinal', {
        dataFinal: filters.dataAberturaFinal,
      })
    }

    if (filters.capitalSocialMinimo !== undefined) {
      builder.andWhere('company.capital_social >= :capitalMinimo', {
        capitalMinimo: filters.capitalSocialMinimo,
      })
    }

    if (filters.capitalSocialMaximo !== undefined) {
      builder.andWhere('company.capital_social <= :capitalMaximo', {
        capitalMaximo: filters.capitalSocialMaximo,
      })
    }

    if (filters.possuiTelefone !== undefined) {
      builder.andWhere(
        `COALESCE(NULLIF(establishment.telefone1,''),NULLIF(establishment.telefone2,'')) IS ${filters.possuiTelefone ? 'NOT ' : ''}NULL`,
      )
    }

    if (filters.possuiEmail !== undefined) {
      builder.andWhere(
        `NULLIF(establishment.correio_eletronico,'') IS ${filters.possuiEmail ? 'NOT ' : ''}NULL`,
      )
    }

    const found = await builder
      .clone()
      .select('COUNT(*)', 'total')
      .getRawOne<{ total: string }>()

    if (query.days !== null) {
      builder.andWhere(
        `NOT EXISTS (
          SELECT 1 FROM exportacao_itens item
          JOIN exportacoes job ON job.id = item.exportacao_id
          WHERE item.cnpj = establishment.cnpj
            AND job.status = :completed
            AND item.exportado_em >= :reference::timestamptz - (:days::int * interval '1 day')
            AND item.exportado_em <= :reference::timestamptz
        )`,
        {
          completed: StatusExportacao.COMPLETED,
          reference: query.reference.toISOString(),
          days: query.days,
        },
      )
    }

    const eligible =
      query.days === null
        ? found
        : await builder
            .select('COUNT(*)', 'total')
            .getRawOne<{ total: string }>()

    return {
      totalEncontrados: Number(found?.total ?? 0),
      totalExportadosRecentemente:
        Number(found?.total ?? 0) - Number(eligible?.total ?? 0),
      totalElegiveis: Number(eligible?.total ?? 0),
      competencia,
      observacao:
        'Os totais podem mudar se outra exportação for concluída antes da execução.',
    }
  }
}
