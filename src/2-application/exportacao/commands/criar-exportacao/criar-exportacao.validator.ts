import { Injectable } from '@nestjs/common'
import { ICommandValidator } from '@/3-infra/crqs/command-validator'
import { plainToInstance } from 'class-transformer'
import { validateSync } from 'class-validator'
import { FiltrosExportacaoDto } from '@/2-application/exportacao/queries/get-previa-exportacao/get-previa-exportacao.dto'
import { CriarExportacaoCommand } from '@/2-application/exportacao/commands/criar-exportacao/criar-exportacao.command'
import { EstabelecimentoExportacaoCsvMapper } from '@/3-infra/exportacao/mappers/estabelecimento-exportacao-csv.mapper'
import { CommandValidatorBase } from '@/2-application/validators'

@Injectable()
export class CriarExportacaoCommandValidator
  extends CommandValidatorBase<CriarExportacaoCommand>
  implements ICommandValidator<CriarExportacaoCommand>
{
  private readonly csv = new EstabelecimentoExportacaoCsvMapper()

  constructor() {
    super()
    this.object('filters', (command) => command.data.filters).must(
      (filters) => this.filtrosValidos(filters),
      'Filtros inválidos.',
    )
    this.string('format', (command) => command.data.format).must(
      (format) => format === 'CSV',
      'Formato de exportação inválido.',
    )
    this.number(
      'excludeExportedWithinDays',
      (command) => command.data.excludeExportedWithinDays,
    ).must(
      (days) =>
        days == null ||
        (Number.isSafeInteger(days) && days >= 1 && days <= 36500),
      'excludeExportedWithinDays deve ser inteiro entre 1 e 36500.',
    )
    this.object('columns', (command) => command.data.columns).must(
      (columns) => this.csv.colunasValidas(columns),
      'Colunas inválidas.',
    )
  }

  private filtrosValidos(value: unknown): boolean {
    if (!value || typeof value !== 'object' || Array.isArray(value))
      return false
    const filters = plainToInstance(FiltrosExportacaoDto, value)
    return (
      validateSync(filters, {
        whitelist: true,
        forbidNonWhitelisted: true,
      }).length === 0
    )
  }
}
