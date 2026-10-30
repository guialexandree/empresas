import { BaseEntity } from '@/1-domain/interfaces/base-entity'
import {
  ArquivoImportacao,
  ImportacaoProps,
} from '@/1-domain/models/importacao.model'
import { StatusImportacao } from '@/1-domain/models/status-importacao.enum'
import { Guard } from '@/1-domain/validators/guard'
import { Validator } from '@/1-domain/validators/validator'

export class Importacao extends BaseEntity<string> {
  private constructor(private props: ImportacaoProps) {
    super(props.id)
  }
  static criar(
    id: string,
    competencia: string,
    arquivos: ArquivoImportacao[],
    now = new Date(),
  ): Importacao {
    Guard.enforce(
      Validator.campo('competencia', competencia)
        .required()
        .matches(/^\d{4}-(0[1-9]|1[0-2])$/),
    )
    return new Importacao({
      id,
      competencia,
      arquivos,
      status: StatusImportacao.PENDING,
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
  static restaurar(props: ImportacaoProps): Importacao {
    return new Importacao({ ...props })
  }
  get competencia(): string {
    return this.props.competencia
  }
  get status(): StatusImportacao {
    return this.props.status
  }
  get arquivos(): readonly ArquivoImportacao[] {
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
