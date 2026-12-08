import { CriarImportacaoCommand } from '@/2-application/importacao/commands/criar-importacao/criar-importacao.command'
import { CriarImportacaoCommandValidator } from '@/2-application/importacao/commands/criar-importacao/criar-importacao.validator'
import { CriarExportacaoCommand } from '@/2-application/exportacao/commands/criar-exportacao/criar-exportacao.command'
import { CriarExportacaoCommandValidator } from '@/2-application/exportacao/commands/criar-exportacao/criar-exportacao.validator'
import { IUnitOfWork } from '@/3-infra/database/unit-of-work'

describe('validação dos corpos de criação de jobs', () => {
  it('recusa competência inválida antes de consultar o banco', async () => {
    const existsBy = jest.fn()
    const uow = {
      manager: { getRepository: () => ({ existsBy }) },
    } as unknown as IUnitOfWork
    const validator = new CriarImportacaoCommandValidator(uow)
    const command = new CriarImportacaoCommand('2026-13', {
      path: '/tmp/importacao.zip',
      size: 123,
    })

    await expect(validator.validate(command)).rejects.toMatchObject({
      falhas: [{ propertyName: 'competencia' }],
    })
    expect(existsBy).not.toHaveBeenCalled()
  })

  it('recusa upload ausente no validator do Command', async () => {
    const uow = {
      manager: {
        getRepository: () => ({ existsBy: async () => false }),
      },
    } as unknown as IUnitOfWork
    const validator = new CriarImportacaoCommandValidator(uow)

    await expect(
      validator.validate(new CriarImportacaoCommand('2026-10')),
    ).rejects.toMatchObject({
      falhas: [{ propertyName: 'arquivo' }],
    })
  })

  it('recusa formato e colunas inválidos sem depender de decorators no DTO', async () => {
    const validator = new CriarExportacaoCommandValidator()
    const command = new CriarExportacaoCommand({
      filters: {},
      format: 'PDF' as 'CSV',
      columns: [],
    })

    await expect(validator.validate(command)).rejects.toMatchObject({
      falhas: [{ propertyName: 'format' }, { propertyName: 'columns' }],
    })
  })

  it('aceita TXT somente com CNPJ e valida a quantidade máxima', async () => {
    const validator = new CriarExportacaoCommandValidator()
    const valid = new CriarExportacaoCommand({
      filters: {},
      format: 'TXT',
      columns: ['cnpj'],
      maxRecords: 1000,
    })

    await expect(validator.validate(valid)).resolves.toBeUndefined()

    const invalid = new CriarExportacaoCommand({
      filters: {},
      format: 'TXT',
      columns: ['cnpj', 'uf'],
      maxRecords: 0,
    })

    await expect(validator.validate(invalid)).rejects.toMatchObject({
      falhas: [{ propertyName: 'maxRecords' }, { propertyName: 'columns' }],
    })
  })
})
