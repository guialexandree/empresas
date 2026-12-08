import { Injectable } from '@nestjs/common'
import { In } from 'typeorm'
import { StatusExportacao } from '@/1-domain/models/status-exportacao.enum'
import { CommandValidatorBase } from '@/2-application/validators'
import { ExcluirExportacaoCommand } from '@/2-application/exportacao/commands/excluir-exportacao/excluir-exportacao.command'
import { IUnitOfWork } from '@/3-infra/database/unit-of-work'
import { ExportacaoEntity } from '@/3-infra/database/typeorm/entities/exportacao.entity'

@Injectable()
export class ExcluirExportacaoCommandValidator extends CommandValidatorBase<ExcluirExportacaoCommand> {
  constructor(private readonly uow: IUnitOfWork) {
    super()

    this.string('id', (command) => command.id)
      .notEmpty()
      .mustExistAsync(
        (id) => this.canDelete(id!),
        'Somente exportações concluídas, canceladas ou com falha podem ser excluídas.',
      )
  }

  private async canDelete(id: string) {
    return this.uow.manager.getRepository(ExportacaoEntity).existsBy({
      id,
      status: In([
        StatusExportacao.COMPLETED,
        StatusExportacao.FAILED,
        StatusExportacao.CANCELLED,
      ]),
    })
  }
}
