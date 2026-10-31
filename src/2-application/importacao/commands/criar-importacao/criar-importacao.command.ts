import { Command, CommandHandler, ICommandHandler } from '@nestjs/cqrs'
import { randomUUID } from 'node:crypto'
import { IUnitOfWork } from '@/3-infra/database/unit-of-work'
import { CommandValidator } from '@/3-infra/crqs/command-validator'
import { CriarImportacaoCommandValidator } from '@/2-application/importacao/commands/criar-importacao/criar-importacao.validator'
import { Importacao } from '@/1-domain/entities/importacao/importacao'
import { ImportacaoMapper } from '@/3-infra/database/mapper/importacao.mapper'
import { ImportacaoEntity } from '@/3-infra/database/typeorm/entities/importacao.entity'
import { DescobertaArquivosImportacaoService } from '@/3-infra/importacao/descoberta-arquivos-importacao.service'
import {
  ArquivoImportacaoEnviado,
  ArquivoImportacaoService,
} from '@/3-infra/importacao/arquivo-importacao.service'

@CommandValidator(CriarImportacaoCommandValidator)
export class CriarImportacaoCommand extends Command<{ id: string }> {
  constructor(
    public readonly competencia: string,
    public readonly arquivo?: ArquivoImportacaoEnviado,
  ) {
    super()
  }
}

@CommandHandler(CriarImportacaoCommand)
export class CriarImportacaoCommandHandler implements ICommandHandler<CriarImportacaoCommand> {
  private readonly mapper = new ImportacaoMapper()

  constructor(
    private readonly uow: IUnitOfWork,
    private readonly archives: ArquivoImportacaoService,
    private readonly descoberta: DescobertaArquivosImportacaoService,
  ) {}

  async execute(command: CriarImportacaoCommand) {
    const archive = await this.archives.salvar(command.arquivo)

    try {
      const arquivos = await this.descoberta.descobrir(archive)
      const id = randomUUID()
      const importacao = Importacao.criar(id, command.competencia, arquivos)

      await this.uow.manager
        .getRepository(ImportacaoEntity)
        .save(this.mapper.toPersistence(importacao))

      return { id }
    } catch (error) {
      await this.archives.remove(archive)
      throw error
    }
  }
}
