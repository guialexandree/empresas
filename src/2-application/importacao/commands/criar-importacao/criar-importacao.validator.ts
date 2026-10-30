import { Injectable } from '@nestjs/common'
import { CommandValidatorBase } from '@/2-application/validators'
import { ICommandValidator } from '@/3-infra/crqs/command-validator'
import { IUnitOfWork } from '@/3-infra/database/unit-of-work'
import { CriarImportacaoCommand } from '@/2-application/importacao/commands/criar-importacao/criar-importacao.command'
import { ImportacaoEntity } from '@/3-infra/database/typeorm/entities/importacao.entity'

const competenciaValida = (value: unknown): value is string =>
  typeof value === 'string' && /^\d{4}-(0[1-9]|1[0-2])$/.test(value)

@Injectable()
export class CriarImportacaoCommandValidator
  extends CommandValidatorBase<CriarImportacaoCommand>
  implements ICommandValidator<CriarImportacaoCommand>
{
  constructor(private readonly uow: IUnitOfWork) {
    super()
    this.string('competencia', (command) => command.competencia).must(
      competenciaValida,
      'Competência inválida.',
    )
    this.string('competencia', (command) => command.competencia)
      .when((command) => competenciaValida(command.competencia))
      .mustAsync(
        (competencia) => this.notExists(competencia!),
        'Competência já importada ou em processamento.',
      )
    this.object('arquivo', (command) => command.arquivo).must(
      (arquivo) =>
        !!arquivo &&
        typeof arquivo.path === 'string' &&
        !!arquivo.path &&
        typeof arquivo.size === 'number' &&
        arquivo.size > 0,
      'Arquivo de importação inválido.',
    )
  }
  private async notExists(competencia: string): Promise<boolean> {
    return !(await this.uow.manager
      .getRepository(ImportacaoEntity)
      .existsBy({ competencia }))
  }
}
