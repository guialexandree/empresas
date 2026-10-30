import { Command, CommandHandler, ICommandHandler } from '@nestjs/cqrs'
import { IUnitOfWork } from '@/3-infra/database/unit-of-work'
import { CommandValidator } from '@/3-infra/crqs/command-validator'
import { ReverterImportacaoCommandValidator } from '@/2-application/importacao/commands/reverter-importacao/reverter-importacao.validator'
import { BasePublicadaEntity } from '@/3-infra/database/typeorm/entities/base-publicada.entity'
@CommandValidator(ReverterImportacaoCommandValidator)
export class ReverterImportacaoCommand extends Command<{
  competencia: string
}> {
  constructor(public readonly competencia: string) {
    super()
  }
}
@CommandHandler(ReverterImportacaoCommand)
export class ReverterImportacaoCommandHandler implements ICommandHandler<ReverterImportacaoCommand> {
  constructor(private readonly uow: IUnitOfWork) {}
  async execute(command: ReverterImportacaoCommand) {
    await this.uow.transaction(async (tx) => {
      await tx.manager
        .getRepository(BasePublicadaEntity)
        .update(
          { id: 1 },
          { competencia: command.competencia, publicadaEm: new Date() },
        )
    })
    return { competencia: command.competencia }
  }
}
