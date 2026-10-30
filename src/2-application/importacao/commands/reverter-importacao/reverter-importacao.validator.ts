import { Injectable } from '@nestjs/common'
import { CommandValidatorBase } from '@/2-application/validators'
import { IUnitOfWork } from '@/3-infra/database/unit-of-work'
import { ReverterImportacaoCommand } from '@/2-application/importacao/commands/reverter-importacao/reverter-importacao.command'
import { ImportacaoEntity } from '@/3-infra/database/typeorm/entities/importacao.entity'
import { StatusImportacao } from '@/1-domain/models/status-importacao.enum'

@Injectable()
export class ReverterImportacaoCommandValidator extends CommandValidatorBase<ReverterImportacaoCommand> {
  constructor(private readonly uow: IUnitOfWork) {
    super()
    this.string('competencia', (command) => command.competencia)
      .notEmpty()
      .mustExistAsync(
        (competencia) => this.isAvailable(competencia!),
        'Competência não está disponível.',
      )
  }
  private async isAvailable(competencia: string) {
    if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(competencia)) return false
    return this.uow.manager.getRepository(ImportacaoEntity).existsBy({
      competencia,
      status: StatusImportacao.COMPLETED,
    })
  }
}
