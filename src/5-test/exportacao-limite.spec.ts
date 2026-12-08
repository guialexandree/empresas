import {
  CriarExportacaoCommand,
  CriarExportacaoCommandHandler,
} from '@/2-application/exportacao/commands/criar-exportacao/criar-exportacao.command'
import { IUnitOfWork } from '@/3-infra/database/unit-of-work'
import { BasePublicadaEntity } from '@/3-infra/database/typeorm/entities/base-publicada.entity'
import { ExportacaoEntity } from '@/3-infra/database/typeorm/entities/exportacao.entity'

describe('limite da exportação', () => {
  it('registra o job TXT sem executar a contagem da prévia', async () => {
    const save = jest.fn().mockResolvedValue(undefined)
    const findOneBy = jest.fn().mockResolvedValue({ competencia: '2026-10' })
    const getRepository = jest.fn((entity) => {
      if (entity === BasePublicadaEntity) return { findOneBy }
      if (entity === ExportacaoEntity) return { save }
      throw new Error('Consulta inesperada')
    })
    const uow = {
      manager: { getRepository },
    } as unknown as IUnitOfWork
    const handler = new CriarExportacaoCommandHandler(uow)

    await handler.execute(
      new CriarExportacaoCommand({
        filters: { situacaoCadastral: '02' },
        format: 'TXT',
        columns: ['cnpj'],
        maxRecords: 1000,
      }),
    )

    expect(save).toHaveBeenCalledWith(
      expect.objectContaining({
        formato: 'TXT',
        colunas: ['cnpj'],
        limiteRegistros: 1000,
        totalRegistros: '0',
      }),
    )
    expect(findOneBy).toHaveBeenCalledWith({ id: 1 })
    expect(getRepository).toHaveBeenCalledTimes(2)
  })
})
