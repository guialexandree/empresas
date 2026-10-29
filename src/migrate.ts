import { dataSource } from '@/data-source'

const legacyMigrations = [
  'InitialSchema1761700000000',
  'AddHistoryIdAndStatusChecks1761700000001',
]
const tableMigrations = [
  ['CreateBasePublicada1761700000002', 1761700000002],
  ['CreateEmpresas1761700000003', 1761700000003],
  ['CreateEstabelecimentos1761700000004', 1761700000004],
  ['CreateEmpresaLocal1761700000005', 1761700000005],
  ['CreateEstabelecimentoLocal1761700000006', 1761700000006],
  ['CreateImportacoes1761700000007', 1761700000007],
  ['CreateExportacoes1761700000008', 1761700000008],
  ['CreateExportacaoItens1761700000009', 1761700000009],
] as const
const existingTables = [
  'base_publicada',
  'empresas',
  'estabelecimentos',
  'empresa_local',
  'estabelecimento_local',
  'importacoes',
  'exportacoes',
  'exportacao_itens',
]

async function adoptLegacyMigrations(): Promise<void> {
  const q = dataSource.createQueryRunner()
  try {
    if (!(await q.hasTable('migrations'))) return
    await q.startTransaction()
    await q.query(`LOCK TABLE migrations IN EXCLUSIVE MODE`)
    const applied = await q.query(
      `SELECT name FROM migrations WHERE name = ANY($1::text[])`,
      [legacyMigrations],
    )
    if (!applied.length) {
      await q.commitTransaction()
      return
    }
    if (applied.length !== legacyMigrations.length)
      throw new Error('Histórico antigo de migrations incompleto')
    for (const table of existingTables) {
      if (!(await q.hasTable(table)))
        throw new Error(`Tabela ${table} ausente na base antiga`)
    }
    if (!(await q.hasColumn('exportacao_itens', 'id')))
      throw new Error('Estrutura antiga de exportacao_itens incompleta')
    const constraints = await q.query(
      `SELECT conname FROM pg_constraint WHERE
       (conname='importacoes_status_check' AND conrelid='importacoes'::regclass) OR
       (conname='exportacoes_status_check' AND conrelid='exportacoes'::regclass)`,
    )
    if (constraints.length !== 2)
      throw new Error('Restrições de status da base antiga incompletas')

    for (const [name, timestamp] of tableMigrations) {
      await q.query(
        `INSERT INTO migrations (timestamp,name)
         SELECT $1::bigint,$2::varchar WHERE NOT EXISTS
         (SELECT 1 FROM migrations WHERE name=$2::varchar)`,
        [timestamp, name],
      )
    }
    await q.query(`DELETE FROM migrations WHERE name = ANY($1::text[])`, [
      legacyMigrations,
    ])
    await q.commitTransaction()
  } catch (error) {
    if (q.isTransactionActive) await q.rollbackTransaction()
    throw error
  } finally {
    await q.release()
  }
}

void dataSource
  .initialize()
  .then(async () => {
    try {
      await adoptLegacyMigrations()
      await dataSource.runMigrations()
    } finally {
      await dataSource.destroy()
    }
  })
  .catch((error) => {
    console.error(error)
    process.exitCode = 1
  })
