import { Column, Entity, JoinColumn, ManyToOne, PrimaryColumn } from 'typeorm'
import { ExportacaoEntity } from '@/3-infra/database/typeorm/entities/exportacao.entity'

@Entity('exportacao_itens')
export class ItemExportacaoEntity {
  @PrimaryColumn({ type: 'uuid', name: 'id' })
  id!: string

  @Column({ type: 'uuid', name: 'exportacao_id' })
  exportacaoId!: string

  @Column({ type: 'char', length: 14, name: 'cnpj' })
  cnpj!: string

  @Column({ type: 'timestamptz', name: 'exportado_em' })
  exportadoEm!: Date

  @ManyToOne(() => ExportacaoEntity, (exportacao) => exportacao.itens, {
    eager: false,
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'exportacao_id' })
  exportacao?: ExportacaoEntity
}
