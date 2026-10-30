import { Injectable } from '@nestjs/common'
import { CommandValidatorBase } from '@/2-application/validators'
import { IUnitOfWork } from '@/3-infra/database/unit-of-work'
import { CancelarExportacaoCommand } from '@/2-application/exportacao/commands/cancelar-exportacao/cancelar-exportacao.command'
import { ExportacaoEntity } from '@/3-infra/database/typeorm/entities/exportacao.entity'
import { StatusExportacao } from '@/1-domain/models/status-exportacao.enum'
import { In } from 'typeorm'

@Injectable()
export class CancelarExportacaoCommandValidator extends CommandValidatorBase<CancelarExportacaoCommand> {
  constructor(private readonly uow: IUnitOfWork) {
    super()
    this.string('id', (command) => command.id)
      .notEmpty()
      .mustExistAsync(
        (id) => this.canCancel(id!),
        'Exportação não pode ser cancelada.',
      )
  }
  private async canCancel(id: string) {
    return this.uow.manager.getRepository(ExportacaoEntity).existsBy({
      id,
      status: In([StatusExportacao.PENDING, StatusExportacao.PROCESSING]),
    })
  }
}
