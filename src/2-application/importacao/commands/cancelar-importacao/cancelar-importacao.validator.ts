import { Injectable } from '@nestjs/common'
import { CommandValidatorBase } from '@/2-application/validators'
import { IUnitOfWork } from '@/3-infra/database/unit-of-work'
import { CancelarImportacaoCommand } from '@/2-application/importacao/commands/cancelar-importacao/cancelar-importacao.command'
import { ImportacaoEntity } from '@/3-infra/database/typeorm/entities/importacao.entity'
import { StatusImportacao } from '@/1-domain/models/status-importacao.enum'
import { In } from 'typeorm'

@Injectable()
export class CancelarImportacaoCommandValidator extends CommandValidatorBase<CancelarImportacaoCommand> {
  constructor(private readonly uow: IUnitOfWork) {
    super()
    this.string('id', (command) => command.id)
      .notEmpty()
      .mustExistAsync(
        (id) => this.canCancel(id!),
        'Importação não pode ser cancelada.',
      )
  }
  private async canCancel(id: string) {
    return this.uow.manager.getRepository(ImportacaoEntity).existsBy({
      id,
      status: In([StatusImportacao.PENDING, StatusImportacao.PROCESSING]),
    })
  }
}
