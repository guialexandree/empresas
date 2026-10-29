import { Column, Entity, OneToMany, PrimaryColumn } from 'typeorm'
import { ExportItemEntity } from '@/3-infra/database/typeorm/entities/export-item.entity'
import { ExportStatus } from '@/1-domain/models/export-status.enum'

@Entity('exportacoes')
export class ExportEntity {
  @PrimaryColumn({ type: 'uuid' })
  id!: string

  @Column({ type: 'varchar', length: 20 })
  status!: ExportStatus

  @Column({ type: 'jsonb', name: 'filtros' })
  filtros!: Record<string, unknown>

  @Column({ type: 'varchar', length: 10, name: 'formato' })
  formato!: string

  @Column({ type: 'jsonb', name: 'colunas' })
  colunas!: string[] | null

  @Column({ type: 'char', length: 7, name: 'competencia' })
  competencia!: string

  @Column({ type: 'int', name: 'excluir_dias', nullable: true })
  excluirDias!: number | null

  @Column({ type: 'timestamptz', name: 'referencia_em' })
  referenciaEm!: Date

  @Column({ type: 'bigint', name: 'total_registros' })
  totalRegistros!: string

  @Column({ type: 'bigint', name: 'progresso' })
  progresso!: string

  @Column({ type: 'text', name: 'arquivo', nullable: true })
  arquivo!: string | null

  @Column({ type: 'text', name: 'erro', nullable: true })
  erro!: string | null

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

  @OneToMany(() => ExportItemEntity, (item) => item.exportacao, {
    eager: false,
  })
  itens?: ExportItemEntity[]
}
