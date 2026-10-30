import { randomUUID } from 'node:crypto'
import { dataSource } from '@/3-infra/database/data-source'
import { IUnitOfWork } from '@/3-infra/database/unit-of-work'
import { GetEmpresasFilters } from '@/2-application/empresa/queries/get-empresas/get-empresas.filters'
import { GetEstabelecimentosFilters } from '@/2-application/estabelecimento/queries/get-estabelecimentos/get-estabelecimentos.filters'
import {
  GetPreviaExportacaoQuery,
  GetPreviaExportacaoQueryHandler,
} from '@/2-application/exportacao/queries/get-previa-exportacao/get-previa-exportacao.query'
import {
  GetEstabelecimentosQuery,
  GetEstabelecimentosQueryHandler,
} from '@/2-application/estabelecimento/queries/get-estabelecimentos/get-estabelecimentos.query'
import {
  GetEmpresasQuery,
  GetEmpresasQueryHandler,
} from '@/2-application/empresa/queries/get-empresas/get-empresas.query'
import {
  GetEmpresaQuery,
  GetEmpresaQueryHandler,
} from '@/2-application/empresa/queries/get-empresa/get-empresa.query'
import {
  GetEstabelecimentoQuery,
  GetEstabelecimentoQueryHandler,
} from '@/2-application/estabelecimento/queries/get-estabelecimento/get-estabelecimento.query'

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
      await q.query(
        `UPDATE base_publicada SET competencia='2099-12' WHERE id=1`,
      )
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
      const preview = new GetPreviaExportacaoQueryHandler({
        manager: q.manager,
      } as IUnitOfWork)
      const query = new GetPreviaExportacaoQuery({ uf: 'SP' }, 30, reference)
      expect((await preview.execute(query)).totalElegiveis).toBe(1)

      await q.query(`UPDATE exportacoes SET status='COMPLETED' WHERE id=$1`, [
        id,
      ])
      expect((await preview.execute(query)).totalElegiveis).toBe(0)

      await q.query(
        `UPDATE exportacao_itens SET exportado_em='2026-09-01T00:00:00Z' WHERE exportacao_id=$1`,
        [id],
      )
      expect((await preview.execute(query)).totalElegiveis).toBe(1)
    } finally {
      await q.rollbackTransaction()
      await q.release()
    }
  })

  it('consulta apenas a competência oficial e ignora dados locais antigos', async () => {
    const q = dataSource.createQueryRunner()
    await q.connect()
    await q.startTransaction()
    try {
      await q.query(
        `UPDATE base_publicada SET competencia='2099-12' WHERE id=1`,
      )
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
      const uow = { manager: q.manager } as IUnitOfWork
      const establishments = new GetEstabelecimentosQueryHandler(uow)
      const companies = new GetEmpresasQueryHandler(uow)
      expect(
        (
          await establishments.execute(
            new GetEstabelecimentosQuery(
              Object.assign(new GetEstabelecimentosFilters(), {
                uf: 'SP',
                porte: '01',
                razaoSocial: 'OFICIAL',
              }),
            ),
          )
        ).lista.map((row) => row.cnpj),
      ).toEqual(['99999998000101'])
      expect(
        (
          await establishments.execute(
            new GetEstabelecimentosQuery(
              Object.assign(new GetEstabelecimentosFilters(), {
                uf: 'RJ',
                porte: '03',
              }),
            ),
          )
        ).lista,
      ).toEqual([])
      expect(
        (
          await companies.execute(
            new GetEmpresasQuery(
              Object.assign(new GetEmpresasFilters(), {
                uf: 'SP',
                porte: '01',
              }),
            ),
          )
        ).lista.map((row) => row.cnpjBasico),
      ).toEqual(['99999998'])
      expect(
        await new GetEmpresaQueryHandler(uow).execute(
          new GetEmpresaQuery('99999998'),
        ),
      ).toMatchObject({ cnpjBasico: '99999998', razaoSocial: 'OFICIAL' })
      expect(
        await new GetEstabelecimentoQueryHandler(uow).execute(
          new GetEstabelecimentoQuery('99999998000101'),
        ),
      ).toMatchObject({ cnpj: '99999998000101', uf: 'SP' })
    } finally {
      await q.rollbackTransaction()
      await q.release()
    }
  })
})
