import { Injectable, Logger } from '@nestjs/common'
import { InjectDataSource } from '@nestjs/typeorm'
import { DataSource } from 'typeorm'
import { Client } from 'pg'
import { from as copyFrom } from 'pg-copy-streams'
import { parse } from 'csv-parse'
import * as iconv from 'iconv-lite'
import * as unzipper from 'unzipper'
import { createReadStream } from 'node:fs'
import { join } from 'node:path'
import { Readable, Transform } from 'node:stream'
import { pipeline } from 'node:stream/promises'
import { ImportStatus } from '@/1-domain/models/import-status.enum'

type ImportFile = { type: 'companies' | 'establishments'; location: string }
type ImportJob = {
  id: string
  competencia: string
  arquivos: ImportFile[]
  arquivos_concluidos: string[]
  total_empresas: string
  total_estabelecimentos: string
}
const columns = {
  companies: [
    'competencia',
    'cnpj_basico',
    'razao_social',
    'natureza_juridica',
    'qualificacao_responsavel',
    'capital_social',
    'porte',
    'ente_federativo_responsavel',
  ],
  establishments: [
    'competencia',
    'cnpj_basico',
    'cnpj_ordem',
    'cnpj_dv',
    'cnpj',
    'identificador_matriz_filial',
    'nome_fantasia',
    'situacao_cadastral',
    'data_situacao_cadastral',
    'motivo_situacao_cadastral',
    'nome_cidade_exterior',
    'pais',
    'data_inicio_atividade',
    'cnae_fiscal_principal',
    'cnae_fiscal_secundaria',
    'tipo_logradouro',
    'logradouro',
    'numero',
    'complemento',
    'bairro',
    'cep',
    'uf',
    'municipio',
    'ddd1',
    'telefone1',
    'ddd2',
    'telefone2',
    'ddd_fax',
    'fax',
    'correio_eletronico',
    'situacao_especial',
    'data_situacao_especial',
  ],
}
const date = (value: string) =>
  /^\d{8}$/.test(value) && value !== '00000000'
    ? `${value.slice(0, 4)}-${value.slice(4, 6)}-${value.slice(6)}`
    : ''
const csv = (value: string | null | undefined) =>
  value == null || value === '' ? '' : `"${value.replace(/"/g, '""')}"`

@Injectable()
export class ImportProcessor {
  private readonly logger = new Logger(ImportProcessor.name)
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
        `SELECT pg_try_advisory_lock(260,1) AS acquired`,
      )
      if (!lock.rows[0].acquired) return false
      await client.query(
        `UPDATE importacoes SET status='PENDING' WHERE status='PROCESSING' AND atualizada_em < now()-interval '20 minutes'`,
      )
      const claim =
        await client.query(`UPDATE importacoes SET status='PROCESSING',tentativas=tentativas+1,
        iniciada_em=COALESCE(iniciada_em,now()),atualizada_em=now() WHERE id=(
        SELECT id FROM importacoes WHERE status='PENDING' ORDER BY criada_em FOR UPDATE SKIP LOCKED LIMIT 1
      ) RETURNING *`)
      if (!claim.rowCount) return false
      const job = claim.rows[0] as ImportJob
      try {
        await this.processJob(client, job)
      } catch (error) {
        const [row] = await this.db.query(
          `SELECT cancelar FROM importacoes WHERE id=$1`,
          [job.id],
        )
        const status = row?.cancelar
          ? ImportStatus.CANCELLED
          : ImportStatus.FAILED
        await this.db.query(
          `UPDATE importacoes SET status=$2,erro=$3,progresso=total_empresas+total_estabelecimentos,
          atualizada_em=now(),finalizada_em=now() WHERE id=$1`,
          [job.id, status, String(error)],
        )
        this.logger.error(`Importação ${job.id}: ${String(error)}`)
      }
      return true
    } finally {
      await client
        .query(`SELECT pg_advisory_unlock(260,1)`)
        .catch(() => undefined)
      await client.end()
    }
  }

  private async processJob(client: Client, job: ImportJob): Promise<void> {
    const files = [...job.arquivos].sort((a, b) =>
      a.type === 'companies' && b.type === 'establishments'
        ? -1
        : a.type === 'establishments' && b.type === 'companies'
          ? 1
          : 0,
    )
    for (const file of files) {
      if (job.arquivos_concluidos.includes(file.location)) continue
      await this.checkCancel(job.id)
      await this.loadFile(client, job, file)
    }
    const [counts] = await this.db.query(
      `SELECT (SELECT count(*) FROM empresas WHERE competencia=$1)::bigint AS companies,
      (SELECT count(*) FROM estabelecimentos WHERE competencia=$1)::bigint AS establishments`,
      [job.competencia],
    )
    if (Number(counts.companies) < 1 || Number(counts.establishments) < 1)
      throw new Error('Base vazia ou incompleta')
    const [orphan] = await this.db.query(
      `SELECT EXISTS(SELECT 1 FROM estabelecimentos e LEFT JOIN empresas c ON c.competencia=e.competencia AND c.cnpj_basico=e.cnpj_basico
      WHERE e.competencia=$1 AND c.cnpj_basico IS NULL) AS found`,
      [job.competencia],
    )
    if (orphan.found) throw new Error('Estabelecimento sem empresa')
    await this.db.transaction(async (manager) => {
      const [cancel] = await manager.query(
        `SELECT cancelar FROM importacoes WHERE id=$1 FOR UPDATE`,
        [job.id],
      )
      if (cancel?.cancelar) throw new Error('Importação cancelada')
      await manager.query(
        `UPDATE base_publicada SET competencia=$1,publicada_em=now() WHERE id=1`,
        [job.competencia],
      )
      await manager.query(
        `UPDATE importacoes SET status='COMPLETED',total_empresas=$2,total_estabelecimentos=$3,
        progresso=$2::bigint+$3::bigint,finalizada_em=now(),atualizada_em=now() WHERE id=$1`,
        [job.id, counts.companies, counts.establishments],
      )
    })
  }

  private async loadFile(
    client: Client,
    job: ImportJob,
    file: ImportFile,
  ): Promise<number> {
    let count = 0
    const source = await this.open(file.location)
    const zip = source.pipe(unzipper.Parse({ forceStream: true }))
    await client.query('BEGIN')
    try {
      for await (const entry of zip) {
        if (entry.type !== 'File') {
          entry.autodrain()
          continue
        }
        const table =
          file.type === 'companies' ? 'empresas' : 'estabelecimentos'
        const copy = client.query(
          copyFrom(
            `COPY ${table} (${columns[file.type].join(',')}) FROM STDIN WITH (FORMAT csv, DELIMITER ',', NULL '')`,
          ),
        )
        const mapped = new Transform({
          writableObjectMode: true,
          transform: async (raw: string[], _encoding, callback) => {
            try {
              const expected = file.type === 'companies' ? 7 : 30
              if (raw.length !== expected)
                throw new Error(
                  `Layout ${file.type}: esperado ${expected}, recebido ${raw.length}`,
                )
              const row =
                file.type === 'companies'
                  ? [
                      job.competencia,
                      ...raw.slice(0, 4),
                      raw[4].replace(',', '.'),
                      ...raw.slice(5),
                    ]
                  : [
                      job.competencia,
                      raw[0],
                      raw[1],
                      raw[2],
                      `${raw[0]}${raw[1]}${raw[2]}`,
                      ...raw.slice(3, 6),
                      date(raw[6]),
                      ...raw.slice(7, 10),
                      date(raw[10]),
                      ...raw.slice(11, 29),
                      date(raw[29]),
                    ]
              count++
              if (count % 100000 === 0) {
                await this.db.query(
                  `UPDATE importacoes SET progresso=total_empresas+total_estabelecimentos+$2,atualizada_em=now() WHERE id=$1`,
                  [job.id, count],
                )
                await this.checkCancel(job.id)
              }
              callback(null, row.map((v) => csv(v)).join(',') + '\n')
            } catch (error) {
              callback(error as Error)
            }
          },
        })
        await pipeline(
          entry,
          iconv.decodeStream('latin1'),
          parse({ delimiter: ';', quote: '"', relax_quotes: true }),
          mapped,
          copy,
        )
      }
      if (!count) throw new Error('Arquivo ZIP sem linhas de dados')
      const totalColumn =
        file.type === 'companies' ? 'total_empresas' : 'total_estabelecimentos'
      await client.query(
        `UPDATE importacoes SET arquivos_concluidos=arquivos_concluidos || $2::jsonb,
         ${totalColumn}=${totalColumn}+$3,progresso=total_empresas+total_estabelecimentos+$3,
         atualizada_em=now() WHERE id=$1`,
        [job.id, JSON.stringify([file.location]), count],
      )
      await client.query('COMMIT')
      return count
    } catch (error) {
      zip.destroy()
      await client.query('ROLLBACK').catch(() => undefined)
      throw error
    }
  }

  private async open(location: string): Promise<Readable> {
    if (/^https:\/\//.test(location)) {
      let url = new URL(location)
      for (let redirect = 0; redirect < 4; redirect++) {
        if (
          url.protocol !== 'https:' ||
          url.hostname !== 'arquivos.receitafederal.gov.br'
        )
          throw new Error('Origem de download não permitida')
        const response = await fetch(url, { redirect: 'manual' })
        if (response.status >= 300 && response.status < 400) {
          const next = response.headers.get('location')
          if (!next) throw new Error('Redirecionamento inválido')
          url = new URL(next, url)
          continue
        }
        if (!response.ok || !response.body)
          throw new Error('Falha no download da Receita Federal')
        return Readable.fromWeb(
          response.body as unknown as import('node:stream/web').ReadableStream,
        )
      }
      throw new Error('Redirecionamentos em excesso')
    }
    return createReadStream(
      join(process.env.IMPORT_DIR ?? '/data/imports', location),
    )
  }
  private async checkCancel(id: string) {
    const [row] = await this.db.query(
      `SELECT cancelar FROM importacoes WHERE id=$1`,
      [id],
    )
    if (row?.cancelar) throw new Error('Importação cancelada')
  }
}
