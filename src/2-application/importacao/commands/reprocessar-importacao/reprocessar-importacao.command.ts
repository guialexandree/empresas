import { Command, CommandHandler, ICommandHandler } from '@nestjs/cqrs'
import { ConflictException } from '@nestjs/common'
import { IUnitOfWork } from '@/3-infra/database/unit-of-work'
import { CommandValidator } from '@/3-infra/crqs/command-validator'
import { ReprocessarImportacaoCommandValidator } from '@/2-application/importacao/commands/reprocessar-importacao/reprocessar-importacao.validator'
import { ImportacaoEntity } from '@/3-infra/database/typeorm/entities/importacao.entity'
import { StatusImportacao } from '@/1-domain/models/status-importacao.enum'
import { In } from 'typeorm'
@CommandValidator(ReprocessarImportacaoCommandValidator)
export class ReprocessarImportacaoCommand extends Command<{ id: string }> {
  constructor(public readonly id: string) {
    super()
  }
}
@CommandHandler(ReprocessarImportacaoCommand)
export class ReprocessarImportacaoCommandHandler implements ICommandHandler<ReprocessarImportacaoCommand> {
  constructor(private readonly uow: IUnitOfWork) {}
  async execute(command: ReprocessarImportacaoCommand) {
    const result = await this.uow.manager
      .getRepository(ImportacaoEntity)
      .update(
        {
          id: command.id,
          status: In([StatusImportacao.FAILED, StatusImportacao.CANCELLED]),
        },
        {
          status: StatusImportacao.PENDING,
          cancelar: false,
          erro: null,
          iniciadaEm: null,
          finalizadaEm: null,
          atualizadaEm: new Date(),
        },
      )
    if (!result.affected)
      throw new ConflictException('Importação não pode ser repetida')
    return { id: command.id }
  }
}
