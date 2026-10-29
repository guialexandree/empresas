import { BaseEntity } from '@/1-domain/interfaces/base-entity'
import { ImportFile, ImportProps } from '@/1-domain/models/import.model'
import { ImportStatus } from '@/1-domain/models/import-status.enum'
import { Guard } from '@/1-domain/validators/guard'
import { Validator } from '@/1-domain/validators/validator'

export class Import extends BaseEntity<string> {
  private constructor(private props: ImportProps) {
    super(props.id)
  }
  static criar(
    id: string,
    competencia: string,
    arquivos: ImportFile[],
    now = new Date(),
  ): Import {
    Guard.enforce(
      Validator.campo('competencia', competencia)
        .required()
        .matches(/^\d{4}-(0[1-9]|1[0-2])$/),
    )
    return new Import({
      id,
      competencia,
      arquivos,
      status: ImportStatus.PENDING,
      arquivosConcluidos: [],
      progresso: 0,
      totalEmpresas: 0,
      totalEstabelecimentos: 0,
      erro: null,
      tentativas: 0,
      cancelar: false,
      criadaEm: now,
      iniciadaEm: null,
      atualizadaEm: now,
      finalizadaEm: null,
    })
  }
  static restaurar(props: ImportProps): Import {
    return new Import({ ...props })
  }
  get competencia(): string {
    return this.props.competencia
  }
  get status(): ImportStatus {
    return this.props.status
  }
  get arquivos(): readonly ImportFile[] {
    return this.props.arquivos
  }
  get arquivosConcluidos(): readonly string[] {
    return this.props.arquivosConcluidos
  }
  get progresso(): number {
    return this.props.progresso
  }
  get totalEmpresas(): number {
    return this.props.totalEmpresas
  }
  get totalEstabelecimentos(): number {
    return this.props.totalEstabelecimentos
  }
  get erro(): string | null {
    return this.props.erro
  }
  get tentativas(): number {
    return this.props.tentativas
  }
  get cancelar(): boolean {
    return this.props.cancelar
  }
  get criadaEm(): Date {
    return this.props.criadaEm
  }
  get iniciadaEm(): Date | null {
    return this.props.iniciadaEm
  }
  get atualizadaEm(): Date {
    return this.props.atualizadaEm
  }
  get finalizadaEm(): Date | null {
    return this.props.finalizadaEm
  }
}
