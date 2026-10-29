import { Injectable, Logger } from '@nestjs/common'
import { InjectDataSource } from '@nestjs/typeorm'
import { DataSource } from 'typeorm'
import { Client } from 'pg'
import QueryStream from 'pg-query-stream'
import { createWriteStream } from 'node:fs'
import { mkdir, open, rename, stat, unlink } from 'node:fs/promises'
import { join } from 'node:path'
import { once } from 'node:events'
import { ExportStatus } from '@/1-domain/models/export-status.enum'
import { parseFilters } from '@/2-application/shared/queries/catalog-filters'
import { applyCatalogFilters } from '@/3-infra/database/typeorm/catalog-filters'
import { CompanyEntity } from '@/3-infra/database/typeorm/entities/company.entity'
import { EstablishmentEntity } from '@/3-infra/database/typeorm/entities/establishment.entity'
import {
  defaultExportColumns,
  exportColumns,
} from '@/1-domain/models/export-columns'

type ExportJob = {
  id: string
  filtros: Record<string, unknown>
  competencia: string
  excluir_dias: number | null
  colunas: string[] | null
}
const root = () => process.env.EXPORT_DIR ?? '/data/exports'
const safeCell = (value: unknown): string => {
  const string = value == null ? '' : String(value)
  const safe =
    /^[\s]*[=+\-@]/.test(string) || /^[\t\r\n]/.test(string)
      ? `'${string}`
      : string
  return `"${safe.replace(/"/g, '""')}"`
}
const phone = (row: Record<string, unknown>) => {
  const ddd = row.ddd1 ?? row.ddd2 ?? ''
  const number = row.telefone1 ?? row.telefone2 ?? ''
  return `${ddd}${number}`
}

@Injectable()
export class ExportProcessor {
  private readonly logger = new Logger(ExportProcessor.name)
  private lastRetentionSweep = 0
  constructor(@InjectDataSource() private readonly db: DataSource) {}
  private client() {
    return new Client({
      host: process.env.DATABASE_HOST,
      port: Number(process.env.DATABASE_PORT ?? 5432),
      user: process.env.DATABASE_USERNAME,
      password: process.env.DATABASE_PASSWORD,
      database: process.env.DATABASE_NAME,
    })
  }
  async processNext(): Promise<boolean> {
    const client = this.client()
    await client.connect()
    try {
      const lock = await client.query(
        `SELECT pg_try_advisory_lock(260,2) AS acquired`,
      )
      if (!lock.rows[0].acquired) return false
      await this.db.query(
        `UPDATE exportacoes SET status='PENDING' WHERE status='PROCESSING' AND atualizada_em < now()-interval '20 minutes'`,
      )
      const [rows] = await this.db
        .query(`UPDATE exportacoes SET status='PROCESSING',referencia_em=now(),iniciada_em=now(),
        progresso=0,erro=NULL,atualizada_em=now() WHERE id=(SELECT id FROM exportacoes WHERE status='PENDING'
        ORDER BY criada_em FOR UPDATE SKIP LOCKED LIMIT 1) RETURNING *`)
      if (!rows.length) {
        await this.pruneFiles()
        return false
      }
      const job = rows[0] as ExportJob
      try {
        await this.processJob(client, job)
      } catch (error) {
        const [row] = await this.db.query(
          `SELECT cancelar FROM exportacoes WHERE id=$1`,
          [job.id],
        )
        await this.cleanup(job.id)
        await this.db.query(
          `UPDATE exportacoes SET status=$2,erro=$3,arquivo=NULL,atualizada_em=now(),finalizada_em=now()
          WHERE id=$1`,
          [
            job.id,
            row?.cancelar ? ExportStatus.CANCELLED : ExportStatus.FAILED,
            String(error),
          ],
        )
        this.logger.error(`Exportação ${job.id}: ${String(error)}`)
      }
      return true
    } finally {
      await client
        .query(`SELECT pg_advisory_unlock(260,2)`)
        .catch(() => undefined)
      await client.end()
    }
  }

  private async processJob(client: Client, job: ExportJob): Promise<void> {
    await this.cleanup(job.id)
    await mkdir(root(), { recursive: true })
    const tmp = join(root(), `${job.id}.csv.part`)
    const final = join(root(), `${job.id}.csv`)
    const columns = job.colunas ?? defaultExportColumns
    if (
      columns.some(
        (column) =>
          !exportColumns.includes(column as (typeof exportColumns)[number]),
      )
    )
      throw new Error('Colunas inválidas')
    const reference = new Date(
      (
        await this.db.query(
          `SELECT referencia_em FROM exportacoes WHERE id=$1`,
          [job.id],
        )
      )[0].referencia_em,
    )
    const builder = this.db
      .getRepository(EstablishmentEntity)
      .createQueryBuilder('establishment')
      .innerJoin(
        CompanyEntity,
        'company',
        'company.competencia = establishment.competencia AND company.cnpj_basico = establishment.cnpj_basico',
      )
      .select('establishment.cnpj', 'cnpj')
      .addSelect("to_jsonb(establishment)-'competencia'", 'establishment')
      .addSelect("to_jsonb(company)-'competencia'", 'company')
      .where('establishment.competencia = :competencia', {
        competencia: job.competencia,
      })
    applyCatalogFilters(builder, parseFilters(job.filtros))
    if (job.excluir_dias !== null)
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
          completed: ExportStatus.COMPLETED,
          reference: reference.toISOString(),
          days: job.excluir_dias,
        },
      )
    const [sql, parameters] = builder
      .orderBy('establishment.cnpj')
      .getQueryAndParameters()
    const stream = client.query(
      new QueryStream(sql, parameters, {
        batchSize: 1000,
      }),
    )
    const output = createWriteStream(tmp, { flags: 'w' })
    let count = 0
    let batch: string[] = []
    try {
      output.write(columns.map(safeCell).join(',') + '\n')
      for await (const row of stream) {
        const establishment = row.establishment as Record<string, unknown>
        const company = row.company as Record<string, unknown>
        const fields: Record<string, unknown> = {
          cnpj: row.cnpj,
          razaoSocial: company.razao_social,
          nomeFantasia: establishment.nome_fantasia,
          porte: company.porte,
          situacaoCadastral: establishment.situacao_cadastral,
          dataInicioAtividade: establishment.data_inicio_atividade,
          cnaeFiscalPrincipal: establishment.cnae_fiscal_principal,
          uf: establishment.uf,
          municipio: establishment.municipio,
          telefone: phone(establishment),
          correioEletronico: establishment.correio_eletronico,
        }
        if (
          !output.write(
            columns.map((column) => safeCell(fields[column])).join(',') + '\n',
          )
        )
          await once(output, 'drain')
        batch.push(String(row.cnpj))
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
      if ((await stat(tmp)).size < 1) throw new Error('Arquivo vazio')
      await rename(tmp, final)
      await this.db.transaction(async (manager) => {
        const [state] = await manager.query(
          `SELECT cancelar,status FROM exportacoes WHERE id=$1 FOR UPDATE`,
          [job.id],
        )
        if (state?.cancelar || state?.status !== ExportStatus.PROCESSING)
          throw new Error('Exportação cancelada')
        const [history] = await manager.query(
          `SELECT count(*)::bigint AS count FROM exportacao_itens WHERE exportacao_id=$1`,
          [job.id],
        )
        if (Number(history.count) !== count)
          throw new Error('Histórico divergente do arquivo')
        const finished = new Date()
        await manager.query(
          `UPDATE exportacao_itens SET exportado_em=$2 WHERE exportacao_id=$1`,
          [job.id, finished],
        )
        await manager.query(
          `UPDATE exportacoes SET status='COMPLETED',total_registros=$2,progresso=$2,
          arquivo=$3,finalizada_em=$4,atualizada_em=$4 WHERE id=$1`,
          [job.id, count, `${job.id}.csv`, finished],
        )
      })
    } catch (error) {
      stream.destroy()
      output.destroy()
      throw error
    }
  }
  private async persistBatch(id: string, cnpjs: string[], progress: number) {
    await this.db.query(
      `INSERT INTO exportacao_itens(exportacao_id,cnpj,exportado_em)
      SELECT $1,unnest($2::text[]),now() ON CONFLICT DO NOTHING`,
      [id, cnpjs],
    )
    await this.db.query(
      `UPDATE exportacoes SET progresso=$2,atualizada_em=now() WHERE id=$1`,
      [id, progress],
    )
    const [state] = await this.db.query(
      `SELECT cancelar FROM exportacoes WHERE id=$1`,
      [id],
    )
    if (state?.cancelar) throw new Error('Exportação cancelada')
  }
  private async cleanup(id: string) {
    await this.db.query(`DELETE FROM exportacao_itens WHERE exportacao_id=$1`, [
      id,
    ])
    await Promise.all([
      unlink(join(root(), `${id}.csv.part`)).catch(() => undefined),
      unlink(join(root(), `${id}.csv`)).catch(() => undefined),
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
    const [rows] = await this.db.query(
      `UPDATE exportacoes SET arquivo=NULL WHERE status='COMPLETED'
      AND arquivo IS NOT NULL AND finalizada_em < now()-($1::int * interval '1 day') RETURNING arquivo`,
      [days],
    )
    await Promise.all(
      rows.map((row: { arquivo: string }) =>
        unlink(join(root(), row.arquivo)).catch(() => undefined),
      ),
    )
  }
}
