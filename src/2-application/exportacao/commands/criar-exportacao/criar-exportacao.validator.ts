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
      (format) => format === 'CSV' || format === 'TXT',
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
    this.number('maxRecords', (command) => command.data.maxRecords).must(
      (limit) =>
        limit == null ||
        (Number.isSafeInteger(limit) && limit >= 1 && limit <= 2147483647),
      'maxRecords deve ser inteiro entre 1 e 2147483647.',
    )
    this.object('columns', (command) => command.data).must(
      (data) =>
        data != null &&
        this.csv.colunasValidas(data.columns) &&
        (data.format !== 'TXT' ||
          (data.columns.length === 1 && data.columns[0] === 'cnpj')),
      'Colunas inválidas para o formato selecionado.',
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
