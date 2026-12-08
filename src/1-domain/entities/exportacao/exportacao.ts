import { BaseEntity } from '@/1-domain/interfaces/base-entity'
import { ExportacaoProps } from '@/1-domain/models/exportacao.model'
import { StatusExportacao } from '@/1-domain/models/status-exportacao.enum'
import { Guard } from '@/1-domain/validators/guard'
import { Validator } from '@/1-domain/validators/validator'

export class Exportacao extends BaseEntity<string> {
  private constructor(private props: ExportacaoProps) {
    super(props.id)
  }
  static criar(
    props: Omit<
      ExportacaoProps,
      'status' | 'arquivo' | 'iniciadaEm' | 'finalizadaEm'
    >,
  ): Exportacao {
    Guard.enforce(
      Validator.init().join(
        Validator.campo('competencia', props.competencia)
          .required()
          .matches(/^\d{4}-(0[1-9]|1[0-2])$/),
        Validator.campo(
          'formato',
          props.formato === 'CSV' || props.formato === 'TXT',
        ).true('Formato de exportação inválido.'),
      ),
    )
    return new Exportacao({
      ...props,
      status: StatusExportacao.PENDING,
      arquivo: null,
      iniciadaEm: null,
      finalizadaEm: null,
    })
  }
  static restaurar(props: ExportacaoProps): Exportacao {
    return new Exportacao({ ...props })
  }
  get status(): StatusExportacao {
    return this.props.status
  }
  get filtros(): Record<string, unknown> {
    return { ...this.props.filtros }
  }
  get formato(): 'CSV' | 'TXT' {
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
    this.transition(StatusExportacao.PENDING, StatusExportacao.PROCESSING)
    this.props.iniciadaEm = now
  }
  concluir(arquivo: string, total: number, now: Date): void {
    this.transition(StatusExportacao.PROCESSING, StatusExportacao.COMPLETED)
    this.props.arquivo = arquivo
    this.props.totalRegistros = total
    this.props.finalizadaEm = now
  }
  falhar(now: Date): void {
    this.transition(StatusExportacao.PROCESSING, StatusExportacao.FAILED)
    this.props.finalizadaEm = now
  }
  cancelar(now: Date): void {
    Guard.enforce(
      Validator.campo(
        'status',
        this.props.status === StatusExportacao.PENDING ||
          this.props.status === StatusExportacao.PROCESSING,
      ).true('Exportação não pode ser cancelada.'),
    )
    this.props.status = StatusExportacao.CANCELLED
    this.props.finalizadaEm = now
  }
  private transition(from: StatusExportacao, to: StatusExportacao): void {
    Guard.enforce(
      Validator.campo('status', this.props.status).equals(
        from,
        `Transição inválida: ${this.props.status} → ${to}.`,
      ),
    )
    this.props.status = to
  }
}
