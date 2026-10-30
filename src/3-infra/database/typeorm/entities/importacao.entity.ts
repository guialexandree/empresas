import { Column, Entity, PrimaryColumn } from 'typeorm'
import { StatusImportacao } from '@/1-domain/models/status-importacao.enum'

@Entity('importacoes')
export class ImportacaoEntity {
  @PrimaryColumn({ type: 'uuid' })
  id!: string

  @Column({ type: 'char', length: 7, name: 'competencia' })
  competencia!: string

  @Column({ type: 'varchar', length: 20, name: 'status' })
  status!: StatusImportacao

  @Column({ type: 'jsonb', name: 'arquivos' })
  arquivos!: unknown[]

  @Column({ type: 'jsonb', name: 'arquivos_concluidos' })
  arquivosConcluidos!: string[]

  @Column({ type: 'bigint', name: 'progresso' })
  progresso!: string

  @Column({ type: 'bigint', name: 'total_empresas' })
  totalEmpresas!: string

  @Column({ type: 'bigint', name: 'total_estabelecimentos' })
  totalEstabelecimentos!: string

  @Column({ type: 'text', name: 'erro', nullable: true })
  erro!: string | null

  @Column({ type: 'int', name: 'tentativas' })
  tentativas!: number

  @Column({ type: 'boolean', name: 'cancelar' })
  cancelar!: boolean

  @Column({ type: 'timestamptz', name: 'criada_em' })
  criadaEm!: Date

  @Column({ type: 'timestamptz', name: 'iniciada_em', nullable: true })
  iniciadaEm!: Date | null

  @Column({ type: 'timestamptz', name: 'atualizada_em' })
  atualizadaEm!: Date

  @Column({ type: 'timestamptz', name: 'finalizada_em', nullable: true })
  finalizadaEm!: Date | null
}
