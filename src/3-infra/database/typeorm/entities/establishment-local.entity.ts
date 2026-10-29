import { Column, Entity, PrimaryColumn } from 'typeorm'

@Entity('estabelecimento_local')
export class EstablishmentLocalEntity {
  @PrimaryColumn({ name: 'cnpj', type: 'char', length: 14 }) cnpj!: string
  @Column({ name: 'cnpj_basico', type: 'char', length: 8 }) cnpjBasico!: string
  @Column({ name: 'dados', type: 'jsonb' }) dados!: Record<string, unknown>
}
