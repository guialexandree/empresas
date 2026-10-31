import { Injectable, Logger } from '@nestjs/common'
import { Client } from 'pg'
import { ArquivoImportacao } from '@/1-domain/models/importacao.model'
import { StatusImportacao } from '@/1-domain/models/status-importacao.enum'
import { TipoArquivoImportacao } from '@/1-domain/models/tipo-arquivo-importacao.enum'
import { IUnitOfWork } from '@/3-infra/database/unit-of-work'
import { ClientePgFactory } from '@/3-infra/database/cliente-pg-factory.service'
import { CopiaImportacaoService } from '@/3-infra/importacao/copia-importacao.service'

type JobImportacao = {
  id: string
  competencia: string
  arquivos: ArquivoImportacao[]
  arquivos_concluidos: string[]
}

type BaseCounts = {
  companies: string
  establishments: string
}

@Injectable()
export class ImportacaoProcessor {
  private readonly logger = new Logger(ImportacaoProcessor.name)

  constructor(
    private readonly uow: IUnitOfWork,
    private readonly clients: ClientePgFactory,
    private readonly copy: CopiaImportacaoService,
  ) {}

  async processNext(): Promise<boolean> {
    const client = this.clients.create()
    let connected = false
    let locked = false

    try {
      await client.connect()
      connected = true
      const lock = await client.query(
        'SELECT pg_try_advisory_lock(260,1) AS acquired',
      )
      if (!lock.rows[0]?.acquired) return false
      locked = true

      await client.query(
        `UPDATE importacoes
         SET status = $1
         WHERE status = $2
           AND atualizada_em < now() - interval '20 minutes'`,
        [StatusImportacao.PENDING, StatusImportacao.PROCESSING],
      )

      const claim = await client.query(
        `UPDATE importacoes
         SET status = $1,
             tentativas = tentativas + 1,
             iniciada_em = COALESCE(iniciada_em, now()),
             atualizada_em = now()
         WHERE id = (
           SELECT id FROM importacoes
           WHERE status = $2
           ORDER BY criada_em
           FOR UPDATE SKIP LOCKED
           LIMIT 1
         )
         RETURNING *`,
        [StatusImportacao.PROCESSING, StatusImportacao.PENDING],
      )
      if (!claim.rowCount) return false

      const job = claim.rows[0] as JobImportacao
      try {
        await this.processJob(client, job)
      } catch (error) {
        await this.fail(job.id, error)
      }
      return true
    } finally {
      if (connected) {
        if (locked) {
          await client
            .query('SELECT pg_advisory_unlock(260,1)')
            .catch(() => undefined)
        }
        await client.end()
      }
    }
  }

  private async processJob(client: Client, job: JobImportacao): Promise<void> {
    const files = [
      ...job.arquivos.filter(
        (file) => file.type === TipoArquivoImportacao.EMPRESAS,
      ),
      ...job.arquivos.filter(
        (file) => file.type === TipoArquivoImportacao.ESTABELECIMENTOS,
      ),
    ]

    for (const file of files) {
      if (job.arquivos_concluidos.includes(file.location)) continue
      await this.checkCancel(job.id)
      await this.loadFile(client, job, file)
    }

    const counts = await this.validateBase(job.competencia)
    await this.uow.transaction(async (transaction) => {
      const [cancel] = await transaction.manager.query(
        'SELECT cancelar FROM importacoes WHERE id = $1 FOR UPDATE',
        [job.id],
      )
      if (cancel?.cancelar) throw new Error('Importação cancelada')

      await transaction.manager.query(
        `UPDATE base_publicada
         SET competencia = $1,
             publicada_em = now()
         WHERE id = 1`,
        [job.competencia],
      )
      await transaction.manager.query(
        `UPDATE importacoes
         SET status = $2,
             total_empresas = $3,
             total_estabelecimentos = $4,
             progresso = $3::bigint + $4::bigint,
             finalizada_em = now(),
             atualizada_em = now()
         WHERE id = $1`,
        [
          job.id,
          StatusImportacao.COMPLETED,
          counts.companies,
          counts.establishments,
        ],
      )
    })
  }

  private async loadFile(
    client: Client,
    job: JobImportacao,
    file: ArquivoImportacao,
  ): Promise<void> {
    await client.query('BEGIN')
    try {
      const onProgress = async (progress: number) => {
        await this.uow.manager.query(
          `UPDATE importacoes
           SET progresso = total_empresas + total_estabelecimentos + $2,
               atualizada_em = now()
           WHERE id = $1`,
          [job.id, progress],
        )
        await this.checkCancel(job.id)
      }

      const count =
        file.type === TipoArquivoImportacao.EMPRESAS
          ? await this.loadCompaniesFile(client, job, file, onProgress)
          : await this.copy.load(client, job.competencia, file, onProgress)
      const totalColumn =
        file.type === TipoArquivoImportacao.EMPRESAS
          ? 'total_empresas'
          : 'total_estabelecimentos'

      await client.query(
        `UPDATE importacoes
         SET arquivos_concluidos = arquivos_concluidos || $2::jsonb,
             ${totalColumn} = ${totalColumn} + $3,
             progresso = total_empresas + total_estabelecimentos + $3,
             atualizada_em = now()
         WHERE id = $1`,
        [job.id, JSON.stringify([file.location]), count],
      )
      await client.query('COMMIT')
    } catch (error) {
      await client.query('ROLLBACK').catch(() => undefined)
      throw error
    }
  }

  private async loadCompaniesFile(
    client: Client,
    job: JobImportacao,
    file: ArquivoImportacao,
    onProgress: (count: number) => Promise<void>,
  ): Promise<number> {
    await client.query('SAVEPOINT empresas_copy')

    try {
      const count = await this.copy.load(
        client,
        job.competencia,
        file,
        onProgress,
      )
      await client.query('RELEASE SAVEPOINT empresas_copy')
      return count
    } catch (error) {
      if ((error as { code?: string }).code !== '23505') {
        throw error
      }

      await client.query('ROLLBACK TO SAVEPOINT empresas_copy')
      await client.query('RELEASE SAVEPOINT empresas_copy')
    }

    this.logger.warn(
      `Arquivo ${file.location}: chave repetida; selecionando a última linha com razão social preenchida`,
    )

    await client.query(
      'CREATE TEMP TABLE importacao_empresas_stage (LIKE empresas) ON COMMIT DROP',
    )
    await client.query(
      'ALTER TABLE importacao_empresas_stage ADD COLUMN linha bigint GENERATED ALWAYS AS IDENTITY',
    )
    await client.query(
      `ALTER TABLE importacao_empresas_stage
       ADD COLUMN nome_preenchido boolean GENERATED ALWAYS AS (
         btrim(razao_social) <> ''
       ) STORED`,
    )
    const sourceCount = await this.copy.load(
      client,
      job.competencia,
      file,
      onProgress,
      'importacao_empresas_stage',
    )

    const inserted = await client.query(
      `INSERT INTO empresas (
         competencia,
         cnpj_basico,
         razao_social,
         natureza_juridica,
         qualificacao_responsavel,
         capital_social,
         porte,
         ente_federativo_responsavel
       )
       SELECT DISTINCT ON (competencia, cnpj_basico)
         competencia,
         cnpj_basico,
         razao_social,
         natureza_juridica,
         qualificacao_responsavel,
         capital_social,
         porte,
         ente_federativo_responsavel
       FROM importacao_empresas_stage
       WHERE true
       ORDER BY competencia, cnpj_basico, nome_preenchido DESC, linha DESC
       ON CONFLICT (competencia, cnpj_basico) DO NOTHING`,
    )

    const updated = await client.query(
      `UPDATE empresas e
       SET razao_social = s.razao_social,
           natureza_juridica = s.natureza_juridica,
           qualificacao_responsavel = s.qualificacao_responsavel,
           capital_social = s.capital_social,
           porte = s.porte,
           ente_federativo_responsavel = s.ente_federativo_responsavel
       FROM (
         SELECT DISTINCT ON (competencia, cnpj_basico) *
         FROM importacao_empresas_stage
         ORDER BY competencia, cnpj_basico, nome_preenchido DESC, linha DESC
       ) s
       WHERE e.competencia = s.competencia
         AND e.cnpj_basico = s.cnpj_basico
         AND (
           s.nome_preenchido
           OR btrim(e.razao_social) = ''
         )
         AND (
           e.razao_social,
           e.natureza_juridica,
           e.qualificacao_responsavel,
           e.capital_social,
           e.porte,
           e.ente_federativo_responsavel
         ) IS DISTINCT FROM (
           s.razao_social,
           s.natureza_juridica,
           s.qualificacao_responsavel,
           s.capital_social,
           s.porte,
           s.ente_federativo_responsavel
         )`,
    )

    const insertedCount = inserted.rowCount ?? 0
    this.logger.warn(
      `Arquivo ${file.location}: ${sourceCount - insertedCount} linha(s) sem nova chave; ${updated.rowCount ?? 0} registro(s) atualizado(s)`,
    )

    return insertedCount
  }

  private async validateBase(competencia: string): Promise<BaseCounts> {
    const [counts] = await this.uow.manager.query(
      `SELECT
         (SELECT count(*) FROM empresas WHERE competencia = $1)::bigint AS companies,
         (SELECT count(*) FROM estabelecimentos WHERE competencia = $1)::bigint AS establishments`,
      [competencia],
    )

    if (Number(counts.companies) < 1 || Number(counts.establishments) < 1) {
      throw new Error('Base vazia ou incompleta')
    }

    const [orphan] = await this.uow.manager.query(
      `SELECT EXISTS (
         SELECT 1
         FROM estabelecimentos e
         LEFT JOIN empresas c
           ON c.competencia = e.competencia
          AND c.cnpj_basico = e.cnpj_basico
         WHERE e.competencia = $1
           AND c.cnpj_basico IS NULL
       ) AS found`,
      [competencia],
    )
    if (orphan.found) throw new Error('Estabelecimento sem empresa')
    return counts as BaseCounts
  }

  private async fail(id: string, error: unknown): Promise<void> {
    const [row] = await this.uow.manager.query(
      'SELECT cancelar FROM importacoes WHERE id = $1',
      [id],
    )
    const status = row?.cancelar
      ? StatusImportacao.CANCELLED
      : StatusImportacao.FAILED
    await this.uow.manager.query(
      `UPDATE importacoes
       SET status = $2,
           erro = $3,
           progresso = total_empresas + total_estabelecimentos,
           atualizada_em = now(),
           finalizada_em = now()
       WHERE id = $1`,
      [id, status, String(error)],
    )
    this.logger.error(`Importação ${id}: ${String(error)}`)
  }

  private async checkCancel(id: string): Promise<void> {
    const [row] = await this.uow.manager.query(
      'SELECT cancelar FROM importacoes WHERE id = $1',
      [id],
    )
    if (row?.cancelar) throw new Error('Importação cancelada')
  }
}
