import { BaseEntity } from '@/1-domain/interfaces/base-entity'
import { ExportProps } from '@/1-domain/models/export.model'
import { ExportStatus } from '@/1-domain/models/export-status.enum'
import { Guard } from '@/1-domain/validators/guard'
import { Validator } from '@/1-domain/validators/validator'

export class Export extends BaseEntity<string> {
  private constructor(private props: ExportProps) {
    super(props.id)
  }
  static criar(
    props: Omit<
      ExportProps,
      'status' | 'arquivo' | 'iniciadaEm' | 'finalizadaEm'
    >,
  ): Export {
    Guard.enforce(
      Validator.init().join(
        Validator.campo('competencia', props.competencia)
          .required()
          .matches(/^\d{4}-(0[1-9]|1[0-2])$/),
        Validator.campo('formato', props.formato).equals('CSV'),
      ),
    )
    return new Export({
      ...props,
      status: ExportStatus.PENDING,
      arquivo: null,
      iniciadaEm: null,
      finalizadaEm: null,
    })
  }
  static restaurar(props: ExportProps): Export {
    return new Export({ ...props })
  }
  get status(): ExportStatus {
    return this.props.status
  }
  get filtros(): Record<string, unknown> {
    return { ...this.props.filtros }
  }
  get formato(): 'CSV' {
    return this.props.formato
  }
  get competencia(): string {
    return this.props.competencia
  }
  get totalRegistros(): number {
    return this.props.totalRegistros
  }
  get arquivo(): string | null {
    return this.props.arquivo
  }
  get iniciadaEm(): Date | null {
    return this.props.iniciadaEm
  }
  get finalizadaEm(): Date | null {
    return this.props.finalizadaEm
  }
  get criadaEm(): Date {
    return this.props.criadaEm
  }
  iniciar(now: Date): void {
    this.transition(ExportStatus.PENDING, ExportStatus.PROCESSING)
    this.props.iniciadaEm = now
  }
  concluir(arquivo: string, total: number, now: Date): void {
    this.transition(ExportStatus.PROCESSING, ExportStatus.COMPLETED)
    this.props.arquivo = arquivo
    this.props.totalRegistros = total
    this.props.finalizadaEm = now
  }
  falhar(now: Date): void {
    this.transition(ExportStatus.PROCESSING, ExportStatus.FAILED)
    this.props.finalizadaEm = now
  }
  cancelar(now: Date): void {
    Guard.enforce(
      Validator.campo(
        'status',
        this.props.status === ExportStatus.PENDING ||
          this.props.status === ExportStatus.PROCESSING,
      ).true('Exportação não pode ser cancelada.'),
    )
    this.props.status = ExportStatus.CANCELLED
    this.props.finalizadaEm = now
  }
  private transition(from: ExportStatus, to: ExportStatus): void {
    Guard.enforce(
      Validator.campo('status', this.props.status).equals(
        from,
        `Transição inválida: ${this.props.status} → ${to}.`,
      ),
    )
    this.props.status = to
  }
}
