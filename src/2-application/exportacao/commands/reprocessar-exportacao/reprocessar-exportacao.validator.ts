import { Injectable } from '@nestjs/common'
import { CommandValidatorBase } from '@/2-application/validators'
import { IUnitOfWork } from '@/3-infra/database/unit-of-work'
import { ReprocessarExportacaoCommand } from '@/2-application/exportacao/commands/reprocessar-exportacao/reprocessar-exportacao.command'
import { ExportacaoEntity } from '@/3-infra/database/typeorm/entities/exportacao.entity'
import { StatusExportacao } from '@/1-domain/models/status-exportacao.enum'
import { In } from 'typeorm'

@Injectable()
export class ReprocessarExportacaoCommandValidator extends CommandValidatorBase<ReprocessarExportacaoCommand> {
  constructor(private readonly uow: IUnitOfWork) {
    super()
    this.string('id', (command) => command.id)
      .notEmpty()
      .mustExistAsync(
        (id) => this.canRetry(id!),
        'Exportação não pode ser repetida.',
      )
  }
  private async canRetry(id: string) {
    return this.uow.manager.getRepository(ExportacaoEntity).existsBy({
      id,
      status: In([StatusExportacao.FAILED, StatusExportacao.CANCELLED]),
    })
  }
}
