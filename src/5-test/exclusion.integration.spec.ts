import { randomUUID } from 'node:crypto'
import { dataSource } from '@/data-source'
import { buildSelection } from '@/3-infra/database/queries/build-selection'

const describeDatabase =
  process.env.TEST_DATABASE === '1' ? describe : describe.skip

describeDatabase('exclusão por histórico no PostgreSQL', () => {
  beforeAll(async () => {
    await dataSource.initialize()
  })
  afterAll(async () => {
    await dataSource.destroy()
  })

  it('considera apenas jobs concluídos, em qualquer competência, na data fixa', async () => {
    const q = dataSource.createQueryRunner()
    await q.connect()
    await q.startTransaction()
    try {
      const company = '99999998'
      const cnpj = '99999998000101'
      const reference = new Date('2026-10-29T12:00:00.000Z')
      await q.query(
        `INSERT INTO empresas(competencia,cnpj_basico,razao_social) VALUES('2099-12',$1,'TESTE')`,
        [company],
      )
      await q.query(
        `INSERT INTO estabelecimentos(competencia,cnpj_basico,cnpj_ordem,cnpj_dv,cnpj,uf)
         VALUES('2099-12',$1,'0001','01',$2,'SP')`,
        [company, cnpj],
      )
      const id = randomUUID()
      await q.query(
        `INSERT INTO exportacoes(id,status,filtros,formato,colunas,competencia,referencia_em)
         VALUES($1,'FAILED','{}','CSV','[]','2099-11',$2)`,
        [id, reference],
      )
      await q.query(
        `INSERT INTO exportacao_itens(exportacao_id,cnpj,exportado_em) VALUES($1,$2,$3)`,
        [id, cnpj, new Date('2026-10-20T12:00:00.000Z')],
      )
      const selection = buildSelection('2099-12', { uf: 'SP' }, 30, reference)
      expect((await q.query(selection.sql, selection.params)).length).toBe(1)

      await q.query(`UPDATE exportacoes SET status='COMPLETED' WHERE id=$1`, [
        id,
      ])
      expect((await q.query(selection.sql, selection.params)).length).toBe(0)

      await q.query(
        `UPDATE exportacao_itens SET exportado_em='2026-09-01T00:00:00Z' WHERE exportacao_id=$1`,
        [id],
      )
      expect((await q.query(selection.sql, selection.params)).length).toBe(1)
    } finally {
      await q.rollbackTransaction()
      await q.release()
    }
  })

  it('combina dados oficiais, alterações locais e novos estabelecimentos', async () => {
    const q = dataSource.createQueryRunner()
    await q.connect()
    await q.startTransaction()
    try {
      await q.query(
        `INSERT INTO empresas(competencia,cnpj_basico,razao_social,porte)
         VALUES('2099-12','99999998','OFICIAL','01')`,
      )
      await q.query(
        `INSERT INTO estabelecimentos(competencia,cnpj_basico,cnpj_ordem,cnpj_dv,cnpj,uf)
         VALUES('2099-12','99999998','0001','01','99999998000101','SP')`,
      )
      await q.query(
        `INSERT INTO empresa_local(cnpj_basico,dados)
         VALUES('99999998','{"razao_social":"LOCAL","porte":"03"}')`,
      )
      await q.query(
        `INSERT INTO estabelecimento_local(cnpj,cnpj_basico,dados)
         VALUES('99999998000101','99999998','{"uf":"RJ","telefone1":"12345678"}'),
               ('99999998000282','99999998','{"uf":"SP","telefone1":"87654321"}')`,
      )
      const rj = buildSelection('2099-12', {
        uf: 'RJ',
        porte: '03',
        razaoSocial: 'LOCAL',
        possuiTelefone: true,
      })
      const sp = buildSelection('2099-12', { uf: 'SP', porte: '03' })
      expect(
        (await q.query(rj.sql, rj.params)).map(
          (row: { cnpj: string }) => row.cnpj,
        ),
      ).toEqual(['99999998000101'])
      expect(
        (await q.query(sp.sql, sp.params)).map(
          (row: { cnpj: string }) => row.cnpj,
        ),
      ).toEqual(['99999998000282'])
    } finally {
      await q.rollbackTransaction()
      await q.release()
    }
  })
})
