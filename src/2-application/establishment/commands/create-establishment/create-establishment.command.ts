import { Command, CommandHandler, ICommandHandler } from '@nestjs/cqrs'
import { Establishment } from '@/1-domain/entities/establishment/establishment'
import { EstablishmentMapper } from '@/3-infra/database/mapper/establishment.mapper'
import { IUnitOfWork } from '@/3-infra/database/unit-of-work'
import { CommandValidator } from '@/3-infra/crqs/command-validator'
import { CreateEstablishmentDto } from '@/2-application/establishment/commands/create-establishment/create-establishment.dto'
import { CreateEstablishmentCommandValidator } from '@/2-application/establishment/commands/create-establishment/create-establishment.validator'
import { EstablishmentLocalEntity } from '@/3-infra/database/typeorm/entities/establishment-local.entity'

@CommandValidator(CreateEstablishmentCommandValidator)
export class CreateEstablishmentCommand extends Command<{ cnpj: string }> {
  constructor(public readonly data: CreateEstablishmentDto) {
    super()
  }
}
@CommandHandler(CreateEstablishmentCommand)
export class CreateEstablishmentCommandHandler implements ICommandHandler<CreateEstablishmentCommand> {
  private readonly mapper = new EstablishmentMapper()
  constructor(private readonly uow: IUnitOfWork) {}
  async execute(command: CreateEstablishmentCommand) {
    const establishment = Establishment.criar(command.data)
    await this.uow.manager.getRepository(EstablishmentLocalEntity).save({
      cnpj: establishment.id!,
      cnpjBasico: command.data.cnpjBasico,
      dados: this.mapper.toPersistence(establishment),
    })
    return { cnpj: establishment.id! }
  }
}
