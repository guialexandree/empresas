import { Column, Entity, PrimaryColumn } from 'typeorm'

@Entity('empresa_local')
export class CompanyLocalEntity {
  @PrimaryColumn({ name: 'cnpj_basico', type: 'char', length: 8 })
  cnpjBasico!: string
  @Column({ name: 'dados', type: 'jsonb' }) dados!: Record<string, unknown>
}
