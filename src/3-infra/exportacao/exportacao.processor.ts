import { Injectable, Logger } from '@nestjs/common'
import { Client } from 'pg'
import QueryStream from 'pg-query-stream'
import { plainToInstance } from 'class-transformer'
import { validateSync } from 'class-validator'
import { createWriteStream } from 'node:fs'
import { mkdir, open, rename, stat, unlink } from 'node:fs/promises'
import { join } from 'node:path'
import { once } from 'node:events'
import { StatusExportacao } from '@/1-domain/models/status-exportacao.enum'
import { FiltrosExportacaoDto } from '@/2-application/exportacao/queries/get-previa-exportacao/get-previa-exportacao.dto'
import { EmpresaEntity } from '@/3-infra/database/typeorm/entities/empresa.entity'
import { EstabelecimentoEntity } from '@/3-infra/database/typeorm/entities/estabelecimento.entity'
import { EstabelecimentoExportacaoCsvMapper } from '@/3-infra/exportacao/mappers/estabelecimento-exportacao-csv.mapper'
import { EstabelecimentoExportacaoTxtMapper } from '@/3-infra/exportacao/mappers/estabelecimento-exportacao-txt.mapper'
import { ClientePgFactory } from '@/3-infra/database/cliente-pg-factory.service'
import { IUnitOfWork } from '@/3-infra/database/unit-of-work'

type JobExportacao = {
  id: string
  filtros: FiltrosExportacaoDto
  competencia: string
  excluir_dias: number | null
  limite_registros: number | null
  formato: 'CSV' | 'TXT'
  colunas: string[]
}

const root = () => process.env.EXPORT_DIR ?? '/data/exports'

@Injectable()
export class ExportacaoProcessor {
  private readonly logger = new Logger(ExportacaoProcessor.name)

  private readonly csv = new EstabelecimentoExportacaoCsvMapper()

  private readonly txt = new EstabelecimentoExportacaoTxtMapper()

  private lastRetentionSweep = 0

  constructor(
    private readonly uow: IUnitOfWork,
    private readonly clients: ClientePgFactory,
  ) {}

  async processNext(): Promise<boolean> {
    const client = this.clients.create()
    let connected = false
    let locked = false

    try {
      await client.connect()
      connected = true

      const lock = await client.query(
        'SELECT pg_try_advisory_lock(260, 2) AS acquired',
      )
      if (!lock.rows[0].acquired) return false
      locked = true

      await this.uow.manager.query(
        `UPDATE exportacoes
         SET status = 'PENDING'
         WHERE status = 'PROCESSING'
           AND atualizada_em < now() - interval '20 minutes'`,
      )

      const [rows] = await this.uow.manager.query(
        `UPDATE exportacoes
         SET status = 'PROCESSING',
             referencia_em = now(),
             iniciada_em = now(),
             progresso = 0,
             erro = NULL,
             atualizada_em = now()
         WHERE id = (
           SELECT id FROM exportacoes
           WHERE status = 'PENDING'
           ORDER BY criada_em
           FOR UPDATE SKIP LOCKED
           LIMIT 1
         )
         RETURNING *`,
      )

      if (!rows.length) {
        await this.pruneFiles()
        return false
      }

      const job = rows[0] as JobExportacao
      try {
        await this.processJob(client, job)
      } catch (error) {
        const [row] = await this.uow.manager.query(
          `SELECT cancelar FROM exportacoes WHERE id=$1`,
          [job.id],
        )
        await this.cleanup(job.id)
        await this.uow.manager.query(
          `UPDATE exportacoes
           SET status = $2,
               erro = $3,
               arquivo = NULL,
               atualizada_em = now(),
               finalizada_em = now()
           WHERE id = $1`,
          [
            job.id,
            row?.cancelar
              ? StatusExportacao.CANCELLED
              : StatusExportacao.FAILED,
            String(error),
          ],
        )
        this.logger.error(`Exportação ${job.id}: ${String(error)}`)
      }
      return true
    } finally {
      if (connected) {
        if (locked) {
          await client
            .query('SELECT pg_advisory_unlock(260, 2)')
            .catch(() => undefined)
        }
        await client.end()
      }
    }
  }

  private async processJob(client: Client, job: JobExportacao): Promise<void> {
    await this.cleanup(job.id)
    await mkdir(root(), { recursive: true })

    if (job.formato !== 'CSV' && job.formato !== 'TXT') {
      throw new Error('Formato de exportação inválido')
    }

    if (
      job.limite_registros !== null &&
      (!Number.isSafeInteger(job.limite_registros) ||
        job.limite_registros < 1 ||
        job.limite_registros > 2147483647)
    ) {
      throw new Error('Limite de registros inválido')
    }

    const extension = job.formato.toLowerCase()
    const tmp = join(root(), `${job.id}.${extension}.part`)
    const final = join(root(), `${job.id}.${extension}`)
    const columns = job.colunas

    if (
      !this.csv.colunasValidas(columns) ||
      (job.formato === 'TXT' && (columns.length !== 1 || columns[0] !== 'cnpj'))
    ) {
      throw new Error('Colunas inválidas')
    }

    const reference = new Date(
      (
        await this.uow.manager.query(
          'SELECT referencia_em FROM exportacoes WHERE id = $1',
          [job.id],
        )
      )[0].referencia_em,
    )

    const builder = this.uow.manager
      .getRepository(EstabelecimentoEntity)
      .createQueryBuilder('establishment')
      .innerJoin(
        EmpresaEntity,
        'company',
        'company.competencia = establishment.competencia AND company.cnpj_basico = establishment.cnpj_basico',
      )
      .select('establishment.cnpj', 'cnpj')
      .addSelect("to_jsonb(establishment)-'competencia'", 'establishment')
      .addSelect("to_jsonb(company)-'competencia'", 'company')
      .where('establishment.competencia = :competencia', {
        competencia: job.competencia,
      })

    if (
      !job.filtros ||
      typeof job.filtros !== 'object' ||
      Array.isArray(job.filtros)
    ) {
      throw new Error('Filtros inválidos')
    }

    const filters = plainToInstance(FiltrosExportacaoDto, job.filtros)
    if (
      validateSync(filters, {
        whitelist: true,
        forbidNonWhitelisted: true,
      }).length
    ) {
      throw new Error('Filtros inválidos')
    }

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

    if (job.excluir_dias !== null) {
      builder.andWhere(
        `NOT EXISTS (
          SELECT 1 FROM exportacao_itens item
          JOIN exportacoes exportacao ON exportacao.id = item.exportacao_id
          WHERE item.cnpj = establishment.cnpj
            AND exportacao.status = :completed
            AND item.exportado_em >= :reference::timestamptz - (:days::int * interval '1 day')
            AND item.exportado_em <= :reference::timestamptz
        )`,
        {
          completed: StatusExportacao.COMPLETED,
          reference: reference.toISOString(),
          days: job.excluir_dias,
        },
      )
    }

    builder
      .orderBy('md5(establishment.cnpj::text) COLLATE "C"', 'ASC')
      .addOrderBy('establishment.cnpj', 'ASC')

    if (job.limite_registros !== null) {
      builder.limit(job.limite_registros)
    }

    const [sql, parameters] = builder.getQueryAndParameters()

    const stream = client.query(
      new QueryStream(sql, parameters, {
        batchSize: 1000,
      }),
    )
    const output = createWriteStream(tmp, { flags: 'w' })
    let count = 0
    let batch: string[] = []

    try {
      if (job.formato === 'CSV') {
        output.write(this.csv.cabecalho(columns))
      }

      for await (const row of stream) {
        const cnpj = String(row.cnpj)
        const line =
          job.formato === 'TXT'
            ? this.txt.linha(cnpj)
            : this.csv.linha(columns, {
                cnpj,
                empresa: row.company as Record<string, unknown>,
                estabelecimento: row.establishment as Record<string, unknown>,
              })

        if (!output.write(line)) {
          await once(output, 'drain')
        }

        batch.push(cnpj)
        count++

        if (batch.length >= 1000) {
          await this.persistBatch(job.id, batch, count)
          batch = []
        }
      }

      if (batch.length) await this.persistBatch(job.id, batch, count)

      output.end()
      await once(output, 'finish')

      const file = await open(tmp, 'r')
      try {
        await file.sync()
      } finally {
        await file.close()
      }

      if (job.formato === 'CSV' && (await stat(tmp)).size < 1) {
        throw new Error('Arquivo vazio')
      }
      await rename(tmp, final)

      await this.uow.transaction(async (transaction) => {
        const [state] = await transaction.manager.query(
          'SELECT cancelar, status FROM exportacoes WHERE id = $1 FOR UPDATE',
          [job.id],
        )

        if (state?.cancelar || state?.status !== StatusExportacao.PROCESSING) {
          throw new Error('Exportação cancelada')
        }

        const [history] = await transaction.manager.query(
          `SELECT count(*)::bigint AS count
           FROM exportacao_itens
           WHERE exportacao_id = $1`,
          [job.id],
        )

        if (Number(history.count) !== count) {
          throw new Error('Histórico divergente do arquivo')
        }

        const finished = new Date()
        await transaction.manager.query(
          `UPDATE exportacao_itens
           SET exportado_em = $2
           WHERE exportacao_id = $1`,
          [job.id, finished],
        )
        await transaction.manager.query(
          `UPDATE exportacoes
           SET status = 'COMPLETED',
               total_registros = $2,
               progresso = $2,
               arquivo = $3,
               finalizada_em = $4,
               atualizada_em = $4
           WHERE id = $1`,
          [job.id, count, `${job.id}.${extension}`, finished],
        )
      })
    } catch (error) {
      stream.destroy()
      output.destroy()
      throw error
    }
  }

  private async persistBatch(id: string, cnpjs: string[], progress: number) {
    await this.uow.manager.query(
      `INSERT INTO exportacao_itens (exportacao_id, cnpj, exportado_em)
       SELECT $1, unnest($2::text[]), now()
       ON CONFLICT DO NOTHING`,
      [id, cnpjs],
    )
    await this.uow.manager.query(
      `UPDATE exportacoes
       SET progresso = $2,
           atualizada_em = now()
       WHERE id = $1`,
      [id, progress],
    )
    const [state] = await this.uow.manager.query(
      'SELECT cancelar FROM exportacoes WHERE id = $1',
      [id],
    )
    if (state?.cancelar) throw new Error('Exportação cancelada')
  }

  private async cleanup(id: string) {
    await this.uow.manager.query(
      'DELETE FROM exportacao_itens WHERE exportacao_id = $1',
      [id],
    )
    await Promise.all([
      unlink(join(root(), `${id}.csv.part`)).catch(() => undefined),
      unlink(join(root(), `${id}.csv`)).catch(() => undefined),
      unlink(join(root(), `${id}.txt.part`)).catch(() => undefined),
      unlink(join(root(), `${id}.txt`)).catch(() => undefined),
    ])
  }

  private async pruneFiles() {
    const days = Number(process.env.EXPORT_RETENTION_DAYS ?? 30)
    if (
      !Number.isSafeInteger(days) ||
      days < 1 ||
      Date.now() - this.lastRetentionSweep < 24 * 60 * 60 * 1000
    )
      return

    this.lastRetentionSweep = Date.now()
    const [rows] = await this.uow.manager.query(
      `UPDATE exportacoes
       SET arquivo = NULL
       WHERE status = 'COMPLETED'
         AND arquivo IS NOT NULL
         AND finalizada_em < now() - ($1::int * interval '1 day')
       RETURNING arquivo`,
      [days],
    )
    await Promise.all(
      rows.map((row: { arquivo: string }) =>
        unlink(join(root(), row.arquivo)).catch(() => undefined),
      ),
    )
  }
}
