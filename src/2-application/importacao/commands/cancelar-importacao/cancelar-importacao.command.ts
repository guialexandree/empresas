import { Command, CommandHandler, ICommandHandler } from '@nestjs/cqrs'
import { ConflictException } from '@nestjs/common'
import { IUnitOfWork } from '@/3-infra/database/unit-of-work'
import { CommandValidator } from '@/3-infra/crqs/command-validator'
import { CancelarImportacaoCommandValidator } from '@/2-application/importacao/commands/cancelar-importacao/cancelar-importacao.validator'
import { ImportacaoEntity } from '@/3-infra/database/typeorm/entities/importacao.entity'
import { StatusImportacao } from '@/1-domain/models/status-importacao.enum'
@CommandValidator(CancelarImportacaoCommandValidator)
export class CancelarImportacaoCommand extends Command<{ id: string }> {
  constructor(public readonly id: string) {
    super()
  }
}
@CommandHandler(CancelarImportacaoCommand)
export class CancelarImportacaoCommandHandler implements ICommandHandler<CancelarImportacaoCommand> {
  constructor(private readonly uow: IUnitOfWork) {}
  async execute(command: CancelarImportacaoCommand) {
    const repository = this.uow.manager.getRepository(ImportacaoEntity)
    const now = new Date()
    const pending = await repository.update(
      { id: command.id, status: StatusImportacao.PENDING },
      {
        cancelar: true,
        status: StatusImportacao.CANCELLED,
        finalizadaEm: now,
        atualizadaEm: now,
      },
    )
    if (!pending.affected) {
      const processing = await repository.update(
        { id: command.id, status: StatusImportacao.PROCESSING },
        { cancelar: true, atualizadaEm: now },
      )
      if (!processing.affected)
        throw new ConflictException('Importação não pode ser cancelada')
    }
    return { id: command.id }
  }
}
