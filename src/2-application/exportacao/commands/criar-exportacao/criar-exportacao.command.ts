import { Command, CommandHandler, ICommandHandler } from '@nestjs/cqrs'
import { ServiceUnavailableException } from '@nestjs/common'
import { randomUUID } from 'node:crypto'
import { IUnitOfWork } from '@/3-infra/database/unit-of-work'
import { CommandValidator } from '@/3-infra/crqs/command-validator'
import { CriarExportacaoDto } from '@/2-application/exportacao/commands/criar-exportacao/criar-exportacao.dto'
import { CriarExportacaoCommandValidator } from '@/2-application/exportacao/commands/criar-exportacao/criar-exportacao.validator'
import { Exportacao } from '@/1-domain/entities/exportacao/exportacao'
import { ExportacaoMapper } from '@/3-infra/database/mapper/exportacao.mapper'
import { ExportacaoEntity } from '@/3-infra/database/typeorm/entities/exportacao.entity'
import { FiltrosExportacaoDto } from '@/2-application/exportacao/queries/get-previa-exportacao/get-previa-exportacao.dto'
import { BasePublicadaEntity } from '@/3-infra/database/typeorm/entities/base-publicada.entity'
import { plainToInstance } from 'class-transformer'

@CommandValidator(CriarExportacaoCommandValidator)
export class CriarExportacaoCommand extends Command<{ id: string }> {
  constructor(public readonly data: CriarExportacaoDto) {
    super()
  }
}

@CommandHandler(CriarExportacaoCommand)
export class CriarExportacaoCommandHandler implements ICommandHandler<CriarExportacaoCommand> {
  private readonly mapper = new ExportacaoMapper()

  constructor(private readonly uow: IUnitOfWork) {}

  async execute(command: CriarExportacaoCommand) {
    const reference = new Date()
    const filters = plainToInstance(FiltrosExportacaoDto, command.data.filters)
    const days = command.data.excludeExportedWithinDays ?? null
    const published = await this.uow.manager
      .getRepository(BasePublicadaEntity)
      .findOneBy({ id: 1 })
    if (!published?.competencia) {
      throw new ServiceUnavailableException('Nenhuma competência publicada')
    }

    const id = randomUUID()
    const exportacao = Exportacao.criar({
      id,
      filtros: { ...filters },
      formato: command.data.format,
      competencia: published.competencia.trim(),
      totalRegistros: 0,
      criadaEm: reference,
    })

    await this.uow.manager.getRepository(ExportacaoEntity).save(
      this.mapper.toPersistence(exportacao, {
        colunas: command.data.columns,
        excluirDias: days,
        limiteRegistros: command.data.maxRecords ?? null,
        referenciaEm: reference,
      }),
    )

    return { id }
  }
}
