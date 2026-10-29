import { Command, CommandHandler, ICommandHandler } from '@nestjs/cqrs'
import { EstablishmentMapper } from '@/3-infra/database/mapper/establishment.mapper'
import {
  establishmentCte,
  getPublishedCompetence,
} from '@/3-infra/database/queries/catalog.sql'
import { IUnitOfWork } from '@/3-infra/database/unit-of-work'
import { CommandValidator } from '@/3-infra/crqs/command-validator'
import { UpdateEstablishmentDto } from '@/2-application/establishment/commands/create-establishment/create-establishment.dto'
import { UpdateEstablishmentCommandValidator } from '@/2-application/establishment/commands/update-establishment/update-establishment.validator'

@CommandValidator(UpdateEstablishmentCommandValidator)
export class UpdateEstablishmentCommand extends Command<{ cnpj: string }> {
  constructor(
    public readonly cnpj: string,
    public readonly data: UpdateEstablishmentDto,
  ) {
    super()
  }
}
@CommandHandler(UpdateEstablishmentCommand)
export class UpdateEstablishmentCommandHandler implements ICommandHandler<UpdateEstablishmentCommand> {
  private readonly mapper = new EstablishmentMapper()
  constructor(private readonly uow: IUnitOfWork) {}
  async execute(command: UpdateEstablishmentCommand) {
    const competencia = await getPublishedCompetence(this.uow.manager)
    const [row] = await this.uow.manager.query(
      `WITH ${establishmentCte} SELECT data FROM establishments WHERE cnpj=$2`,
      [competencia, command.cnpj],
    )
    const current = this.mapper.toDomain(row.data)
    current.alterarDados(command.data)
    await this.uow.manager.query(
      `INSERT INTO estabelecimento_local(cnpj,cnpj_basico,dados) VALUES ($1,$2,$3)
      ON CONFLICT(cnpj) DO UPDATE SET dados=estabelecimento_local.dados || EXCLUDED.dados, atualizada_em=now()`,
      [
        current.id,
        command.cnpj.slice(0, 8),
        this.mapper.toPersistencePatch(current, Object.keys(command.data)),
      ],
    )
    return { cnpj: current.id! }
  }
}
