import { ConflictException, Logger } from '@nestjs/common'
import { Command, CommandHandler, ICommandHandler } from '@nestjs/cqrs'
import { unlink } from 'node:fs/promises'
import { join } from 'node:path'
import { StatusExportacao } from '@/1-domain/models/status-exportacao.enum'
import { ExcluirExportacaoCommandValidator } from '@/2-application/exportacao/commands/excluir-exportacao/excluir-exportacao.validator'
import { CommandValidator } from '@/3-infra/crqs/command-validator'
import { IUnitOfWork } from '@/3-infra/database/unit-of-work'
import { ExportacaoEntity } from '@/3-infra/database/typeorm/entities/exportacao.entity'

@CommandValidator(ExcluirExportacaoCommandValidator)
export class ExcluirExportacaoCommand extends Command<{ id: string }> {
  constructor(public readonly id: string) {
    super()
  }
}

@CommandHandler(ExcluirExportacaoCommand)
export class ExcluirExportacaoCommandHandler implements ICommandHandler<ExcluirExportacaoCommand> {
  private readonly logger = new Logger(ExcluirExportacaoCommandHandler.name)

  constructor(private readonly uow: IUnitOfWork) {}

  async execute(command: ExcluirExportacaoCommand) {
    const result = await this.uow.manager
      .getRepository(ExportacaoEntity)
      .createQueryBuilder()
      .delete()
      .from(ExportacaoEntity)
      .where('id = :id', { id: command.id })
      .andWhere('status IN (:...statuses)', {
        statuses: [
          StatusExportacao.COMPLETED,
          StatusExportacao.FAILED,
          StatusExportacao.CANCELLED,
        ],
      })
      .returning(['formato'])
      .execute()

    if (!result.affected) {
      throw new ConflictException('Exportação não pode ser excluída')
    }

    const format = result.raw[0].formato as string
    const extension = format === 'TXT' ? 'txt' : 'csv'
    await Promise.all(
      [extension, `${extension}.part`].map(async (suffix) => {
        const path = join(
          process.env.EXPORT_DIR ?? '/data/exports',
          `${command.id}.${suffix}`,
        )

        try {
          await unlink(path)
        } catch (error) {
          if ((error as NodeJS.ErrnoException).code !== 'ENOENT') {
            this.logger.warn(
              `Arquivo da exportação ${command.id} não pôde ser removido: ${String(error)}`,
            )
          }
        }
      }),
    )

    return { id: command.id }
  }
}
