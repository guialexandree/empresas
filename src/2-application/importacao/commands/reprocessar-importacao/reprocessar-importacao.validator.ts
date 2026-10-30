import { Injectable } from '@nestjs/common'
import { CommandValidatorBase } from '@/2-application/validators'
import { IUnitOfWork } from '@/3-infra/database/unit-of-work'
import { ReprocessarImportacaoCommand } from '@/2-application/importacao/commands/reprocessar-importacao/reprocessar-importacao.command'
import { ImportacaoEntity } from '@/3-infra/database/typeorm/entities/importacao.entity'
import { StatusImportacao } from '@/1-domain/models/status-importacao.enum'
import { In } from 'typeorm'

@Injectable()
export class ReprocessarImportacaoCommandValidator extends CommandValidatorBase<ReprocessarImportacaoCommand> {
  constructor(private readonly uow: IUnitOfWork) {
    super()
    this.string('id', (command) => command.id)
      .notEmpty()
      .mustExistAsync(
        (id) => this.canRetry(id!),
        'Importação não pode ser repetida.',
      )
  }
  private async canRetry(id: string) {
    return this.uow.manager.getRepository(ImportacaoEntity).existsBy({
      id,
      status: In([StatusImportacao.FAILED, StatusImportacao.CANCELLED]),
    })
  }
}
