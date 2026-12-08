import { dataSource } from '@/3-infra/database/data-source'
import { IUnitOfWork } from '@/3-infra/database/unit-of-work'
import { GetEstabelecimentosFilters } from '@/2-application/estabelecimento/queries/get-estabelecimentos/get-estabelecimentos.filters'
import {
  GetEstabelecimentosQuery,
  GetEstabelecimentosQueryHandler,
} from '@/2-application/estabelecimento/queries/get-estabelecimentos/get-estabelecimentos.query'

const describeDatabase =
  process.env.TEST_DATABASE === '1' ? describe : describe.skip

describeDatabase('ordenação distribuída de estabelecimentos', () => {
  beforeAll(async () => {
    await dataSource.initialize()
  })

  afterAll(async () => {
    await dataSource.destroy()
  })

  it('mistura faixas de CNPJ e mantém a ordem estável entre páginas', async () => {
    const runner = dataSource.createQueryRunner()
    await runner.connect()
    await runner.startTransaction()

    try {
      await runner.query(
        "UPDATE base_publicada SET competencia='2099-12' WHERE id=1",
      )

      for (const cnpjBasico of [
        '00000000',
        '00000123',
        '00001000',
        '99999997',
      ]) {
        await runner.query(
          `INSERT INTO empresas(competencia, cnpj_basico, razao_social)
           VALUES('2099-12', $1, 'ORDEM_DISTRIBUIDA_TESTE')`,
          [cnpjBasico],
        )
        await runner.query(
          `INSERT INTO estabelecimentos(competencia, cnpj_basico, cnpj_ordem, cnpj_dv, cnpj)
           VALUES('2099-12', $1, '0001', '01', $2)`,
          [cnpjBasico, `${cnpjBasico}000101`],
        )
      }

      const handler = new GetEstabelecimentosQueryHandler({
        manager: runner.manager,
      } as IUnitOfWork)
      const getPage = (pagina: number) =>
        handler.execute(
          new GetEstabelecimentosQuery(
            Object.assign(new GetEstabelecimentosFilters(), {
              razaoSocial: 'ORDEM_DISTRIBUIDA_TESTE',
              pagina,
              tamanhoPagina: 2,
            }),
          ),
        )

      const first = await getPage(1)
      const second = await getPage(2)

      expect(first.lista.map((row) => row.cnpj)).toEqual([
        '00001000000101',
        '99999997000101',
      ])
      expect(second.lista.map((row) => row.cnpj)).toEqual([
        '00000123000101',
        '00000000000101',
      ])
      expect((await getPage(1)).lista.map((row) => row.cnpj)).toEqual(
        first.lista.map((row) => row.cnpj),
      )
      expect(first.totalRegistros).toBe(4)
      expect(second.totalRegistros).toBe(4)
    } finally {
      await runner.rollbackTransaction()
      await runner.release()
    }
  })
})
