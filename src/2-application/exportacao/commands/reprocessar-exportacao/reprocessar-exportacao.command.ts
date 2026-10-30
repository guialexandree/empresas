import { Command, CommandHandler, ICommandHandler } from '@nestjs/cqrs'
import { ConflictException } from '@nestjs/common'
import { IUnitOfWork } from '@/3-infra/database/unit-of-work'
import { CommandValidator } from '@/3-infra/crqs/command-validator'
import { ReprocessarExportacaoCommandValidator } from '@/2-application/exportacao/commands/reprocessar-exportacao/reprocessar-exportacao.validator'
import { ExportacaoEntity } from '@/3-infra/database/typeorm/entities/exportacao.entity'
import { StatusExportacao } from '@/1-domain/models/status-exportacao.enum'
import { In } from 'typeorm'

@CommandValidator(ReprocessarExportacaoCommandValidator)
export class ReprocessarExportacaoCommand extends Command<{ id: string }> {
  constructor(public readonly id: string) {
    super()
  }
}
@CommandHandler(ReprocessarExportacaoCommand)
export class ReprocessarExportacaoCommandHandler implements ICommandHandler<ReprocessarExportacaoCommand> {
  constructor(private readonly uow: IUnitOfWork) {}
  async execute(command: ReprocessarExportacaoCommand) {
    const result = await this.uow.manager
      .getRepository(ExportacaoEntity)
      .update(
        {
          id: command.id,
          status: In([StatusExportacao.FAILED, StatusExportacao.CANCELLED]),
        },
        {
          status: StatusExportacao.PENDING,
          cancelar: false,
          erro: null,
          arquivo: null,
          progresso: '0',
          finalizadaEm: null,
          atualizadaEm: new Date(),
        },
      )
    if (!result.affected)
      throw new ConflictException('Exportação não pode ser repetida')
    return { id: command.id }
  }
}
