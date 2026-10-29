import { Injectable } from '@nestjs/common'
import { CommandValidatorBase } from '@/2-application/validators'
import { ICommandValidator } from '@/3-infra/crqs/command-validator'
import { IUnitOfWork } from '@/3-infra/database/unit-of-work'
import { CreateImportCommand } from '@/2-application/import/commands/create-import/create-import.command'

@Injectable()
export class CreateImportCommandValidator
  extends CommandValidatorBase<CreateImportCommand>
  implements ICommandValidator<CreateImportCommand>
{
  constructor(private readonly uow: IUnitOfWork) {
    super()
    this.string('competencia', (command) => command.data.competencia)
      .notEmpty()
      .mustAsync(
        (competencia) => this.notExists(competencia!),
        'Competência já importada ou em processamento.',
      )
    this.object('files', (command) => command.data.files)
      .required()
      .must(
        (files) =>
          Array.isArray(files) &&
          files.some((f) => f.type === 'companies') &&
          files.some((f) => f.type === 'establishments'),
        'Informe arquivos de empresas e estabelecimentos.',
      )
      .must(
        (files) =>
          Array.isArray(files) &&
          new Set(files.map((f) => f.location)).size === files.length,
        'Arquivos duplicados.',
      )
      .must(
        (files) =>
          Array.isArray(files) &&
          files.every((file) => this.isAllowedLocation(file.location)),
        'Origem de arquivo não permitida.',
      )
  }
  private isAllowedLocation(location: string): boolean {
    return (
      /^https:\/\/arquivos\.receitafederal\.gov\.br\//.test(location) ||
      /^[A-Za-z0-9._-]+\.zip$/i.test(location)
    )
  }
  private async notExists(competencia: string): Promise<boolean> {
    const rows = await this.uow.manager.query(
      `SELECT 1 FROM importacoes WHERE competencia=$1 LIMIT 1`,
      [competencia],
    )
    return !rows.length
  }
}
