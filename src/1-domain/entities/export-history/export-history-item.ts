import { ExportHistoryItemProps } from '@/1-domain/models/export-history.model'
import { Guard } from '@/1-domain/validators/guard'
import { Validator } from '@/1-domain/validators/validator'

export class ExportHistoryItem {
  private constructor(private readonly props: ExportHistoryItemProps) {}
  static criar(props: ExportHistoryItemProps) {
    Guard.enforce(
      Validator.campo('cnpj', props.cnpj)
        .required()
        .matches(/^\d{14}$/),
    )
    return new ExportHistoryItem(props)
  }
  static restaurar(props: ExportHistoryItemProps) {
    return new ExportHistoryItem(props)
  }
  get exportacaoId(): string {
    return this.props.exportacaoId
  }
  get cnpj(): string {
    return this.props.cnpj
  }
  get exportadoEm(): Date {
    return this.props.exportadoEm
  }
}
