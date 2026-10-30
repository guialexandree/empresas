import { Column, Entity, PrimaryColumn } from 'typeorm'

@Entity('base_publicada')
export class BasePublicadaEntity {
  @PrimaryColumn({ type: 'smallint' })
  id!: number

  @Column({ type: 'char', length: 7, nullable: true })
  competencia!: string | null

  @Column({ type: 'timestamptz', name: 'publicada_em', nullable: true })
  publicadaEm!: Date | null
}
