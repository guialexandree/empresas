import { dataSource } from '@/3-infra/database/data-source'
import { IUnitOfWork } from '@/3-infra/database/unit-of-work'
import { GetEmpresasFilters } from '@/2-application/empresa/queries/get-empresas/get-empresas.filters'
import {
  GetEmpresasQuery,
  GetEmpresasQueryHandler,
} from '@/2-application/empresa/queries/get-empresas/get-empresas.query'
import { GetEstabelecimentosFilters } from '@/2-application/estabelecimento/queries/get-estabelecimentos/get-estabelecimentos.filters'
import {
  GetEstabelecimentosQuery,
  GetEstabelecimentosQueryHandler,
} from '@/2-application/estabelecimento/queries/get-estabelecimentos/get-estabelecimentos.query'
import {
  GetPreviaExportacaoQuery,
  GetPreviaExportacaoQueryHandler,
} from '@/2-application/exportacao/queries/get-previa-exportacao/get-previa-exportacao.query'

const describeDatabase =
  process.env.TEST_DATABASE === '1' ? describe : describe.skip

describeDatabase('exclusões nas consultas do catálogo', () => {
  beforeAll(async () => {
    await dataSource.initialize()
  })

  afterAll(async () => {
    await dataSource.destroy()
  })

  it('omite SP e PR da listagem e da prévia, preservando RJ e UF vazia', async () => {
    const runner = dataSource.createQueryRunner()
    await runner.connect()
    await runner.startTransaction()

    try {
      await runner.query(
        "UPDATE base_publicada SET competencia='2099-12' WHERE id=1",
      )

      const records: [string, string | null][] = [
        ['99999991', 'SP'],
        ['99999992', 'PR'],
        ['99999993', 'RJ'],
        ['99999994', null],
      ]

      for (const [cnpjBasico, uf] of records) {
        await runner.query(
          `INSERT INTO empresas(competencia,cnpj_basico,razao_social)
           VALUES('2099-12',$1,'UF_EXCLUSAO_TESTE')`,
          [cnpjBasico],
        )
        await runner.query(
          `INSERT INTO estabelecimentos(competencia,cnpj_basico,cnpj_ordem,cnpj_dv,cnpj,uf)
           VALUES('2099-12',$1,'0001','01',$2,$3)`,
          [cnpjBasico, `${cnpjBasico}000101`, uf],
        )
      }

      const uow = { manager: runner.manager } as IUnitOfWork
      const filters = {
        razaoSocial: 'UF_EXCLUSAO_TESTE',
        ufsExcluidas: ['SP', 'PR'],
      }
      const establishments = await new GetEstabelecimentosQueryHandler(
        uow,
      ).execute(
        new GetEstabelecimentosQuery(
          Object.assign(new GetEstabelecimentosFilters(), filters),
        ),
      )
      const companies = await new GetEmpresasQueryHandler(uow).execute(
        new GetEmpresasQuery(Object.assign(new GetEmpresasFilters(), filters)),
      )
      const preview = await new GetPreviaExportacaoQueryHandler(uow).execute(
        new GetPreviaExportacaoQuery(filters, null),
      )

      expect(establishments.lista.map((row) => row.cnpj).sort()).toEqual([
        '99999993000101',
        '99999994000101',
      ])
      expect(establishments.totalRegistros).toBe(2)
      expect(companies.lista.map((row) => row.cnpjBasico)).toEqual([
        '99999993',
        '99999994',
      ])
      expect(companies.totalRegistros).toBe(2)
      expect(preview.totalElegiveis).toBe(2)
    } finally {
      await runner.rollbackTransaction()
      await runner.release()
    }
  })

  it('omite CNAEs principais selecionados e preserva registros sem CNAE', async () => {
    const runner = dataSource.createQueryRunner()
    await runner.connect()
    await runner.startTransaction()

    try {
      await runner.query(
        "UPDATE base_publicada SET competencia='2099-12' WHERE id=1",
      )

      const records: [string, string | null][] = [
        ['99999981', '4711301'],
        ['99999982', '6201501'],
        ['99999983', '5611201'],
        ['99999984', null],
      ]

      for (const [cnpjBasico, cnae] of records) {
        await runner.query(
          `INSERT INTO empresas(competencia,cnpj_basico,razao_social)
           VALUES('2099-12',$1,'CNAE_EXCLUSAO_TESTE')`,
          [cnpjBasico],
        )
        await runner.query(
          `INSERT INTO estabelecimentos(competencia,cnpj_basico,cnpj_ordem,cnpj_dv,cnpj,uf,cnae_fiscal_principal)
           VALUES('2099-12',$1,'0001','01',$2,'RJ',$3)`,
          [cnpjBasico, `${cnpjBasico}000101`, cnae],
        )
      }

      const uow = { manager: runner.manager } as IUnitOfWork
      const filters = {
        razaoSocial: 'CNAE_EXCLUSAO_TESTE',
        cnaesExcluidos: ['4711301', '6201501'],
      }
      const establishments = await new GetEstabelecimentosQueryHandler(
        uow,
      ).execute(
        new GetEstabelecimentosQuery(
          Object.assign(new GetEstabelecimentosFilters(), filters),
        ),
      )
      const companies = await new GetEmpresasQueryHandler(uow).execute(
        new GetEmpresasQuery(Object.assign(new GetEmpresasFilters(), filters)),
      )
      const preview = await new GetPreviaExportacaoQueryHandler(uow).execute(
        new GetPreviaExportacaoQuery(filters, null),
      )

      expect(establishments.lista.map((row) => row.cnpj).sort()).toEqual([
        '99999983000101',
        '99999984000101',
      ])
      expect(establishments.totalRegistros).toBe(2)
      expect(companies.lista.map((row) => row.cnpjBasico)).toEqual([
        '99999983',
        '99999984',
      ])
      expect(companies.totalRegistros).toBe(2)
      expect(preview.totalElegiveis).toBe(2)
    } finally {
      await runner.rollbackTransaction()
      await runner.release()
    }
  })

  it('aplica a exclusão por prefixo somente quando solicitada', async () => {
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
          `INSERT INTO empresas(competencia,cnpj_basico,razao_social)
           VALUES('2099-12',$1,'CNPJ_ZERO_EXCLUSAO_TESTE')`,
          [cnpjBasico],
        )
        await runner.query(
          `INSERT INTO estabelecimentos(competencia,cnpj_basico,cnpj_ordem,cnpj_dv,cnpj,uf)
           VALUES('2099-12',$1,'0001','01',$2,'RJ')`,
          [cnpjBasico, `${cnpjBasico}000101`],
        )
      }

      const uow = { manager: runner.manager } as IUnitOfWork
      const baseFilters = { razaoSocial: 'CNPJ_ZERO_EXCLUSAO_TESTE' }
      const allEstablishments = await new GetEstabelecimentosQueryHandler(
        uow,
      ).execute(
        new GetEstabelecimentosQuery(
          Object.assign(new GetEstabelecimentosFilters(), baseFilters),
        ),
      )
      const allCompanies = await new GetEmpresasQueryHandler(uow).execute(
        new GetEmpresasQuery(
          Object.assign(new GetEmpresasFilters(), baseFilters),
        ),
      )
      const allPreview = await new GetPreviaExportacaoQueryHandler(uow).execute(
        new GetPreviaExportacaoQuery(baseFilters, null),
      )

      expect(allEstablishments.totalRegistros).toBe(4)
      expect(allCompanies.totalRegistros).toBe(4)
      expect(allPreview.totalElegiveis).toBe(4)

      const filters = {
        ...baseFilters,
        prefixoCnpjBasicoExcluido: '00000',
      }
      const establishments = await new GetEstabelecimentosQueryHandler(
        uow,
      ).execute(
        new GetEstabelecimentosQuery(
          Object.assign(new GetEstabelecimentosFilters(), filters),
        ),
      )
      const companies = await new GetEmpresasQueryHandler(uow).execute(
        new GetEmpresasQuery(Object.assign(new GetEmpresasFilters(), filters)),
      )
      const preview = await new GetPreviaExportacaoQueryHandler(uow).execute(
        new GetPreviaExportacaoQuery(filters, null),
      )

      expect(establishments.lista.map((row) => row.cnpj).sort()).toEqual([
        '00001000000101',
        '99999997000101',
      ])
      expect(establishments.totalRegistros).toBe(2)
      expect(companies.lista.map((row) => row.cnpjBasico)).toEqual([
        '00001000',
        '99999997',
      ])
      expect(companies.totalRegistros).toBe(2)
      expect(preview.totalElegiveis).toBe(2)
    } finally {
      await runner.rollbackTransaction()
      await runner.release()
    }
  })
})
