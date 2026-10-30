import { Command, CommandHandler, ICommandHandler } from '@nestjs/cqrs'
import { ConflictException } from '@nestjs/common'
import { IUnitOfWork } from '@/3-infra/database/unit-of-work'
import { CommandValidator } from '@/3-infra/crqs/command-validator'
import { CancelarExportacaoCommandValidator } from '@/2-application/exportacao/commands/cancelar-exportacao/cancelar-exportacao.validator'
import { ExportacaoEntity } from '@/3-infra/database/typeorm/entities/exportacao.entity'
import { StatusExportacao } from '@/1-domain/models/status-exportacao.enum'
@CommandValidator(CancelarExportacaoCommandValidator)
export class CancelarExportacaoCommand extends Command<{ id: string }> {
  constructor(public readonly id: string) {
    super()
  }
}
@CommandHandler(CancelarExportacaoCommand)
export class CancelarExportacaoCommandHandler implements ICommandHandler<CancelarExportacaoCommand> {
  constructor(private readonly uow: IUnitOfWork) {}
  async execute(command: CancelarExportacaoCommand) {
    const repository = this.uow.manager.getRepository(ExportacaoEntity)
    const now = new Date()
    const pending = await repository.update(
      { id: command.id, status: StatusExportacao.PENDING },
      {
        cancelar: true,
        status: StatusExportacao.CANCELLED,
        finalizadaEm: now,
        atualizadaEm: now,
      },
    )
    if (!pending.affected) {
      const processing = await repository.update(
        { id: command.id, status: StatusExportacao.PROCESSING },
        { cancelar: true, atualizadaEm: now },
      )
      if (!processing.affected)
        throw new ConflictException('Exportação não pode ser cancelada')
    }
    return { id: command.id }
  }
}
