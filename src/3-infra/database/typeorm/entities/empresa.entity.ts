import { Column, Entity, OneToMany, PrimaryColumn } from 'typeorm'
import { EstabelecimentoEntity } from '@/3-infra/database/typeorm/entities/estabelecimento.entity'

@Entity('empresas')
export class EmpresaEntity {
  @PrimaryColumn({ name: 'competencia', type: 'char', length: 7 })
  competencia!: string

  @PrimaryColumn({ name: 'cnpj_basico', type: 'char', length: 8 })
  cnpjBasico!: string

  @Column({ name: 'razao_social', type: 'text' })
  razaoSocial!: string

  @Column({
    name: 'natureza_juridica',
    type: 'varchar',
    length: 4,
    nullable: true,
  })
  naturezaJuridica!: string | null

  @Column({
    name: 'qualificacao_responsavel',
    type: 'varchar',
    length: 2,
    nullable: true,
  })
  qualificacaoResponsavel!: string | null

  @Column({
    name: 'capital_social',
    type: 'numeric',
    precision: 18,
    scale: 2,
    nullable: true,
  })
  capitalSocial!: string | null

  @Column({ name: 'porte', type: 'varchar', length: 2, nullable: true })
  porte!: string | null

  @Column({ name: 'ente_federativo_responsavel', type: 'text', nullable: true })
  enteFederativoResponsavel!: string | null

  @OneToMany(
    () => EstabelecimentoEntity,
    (establishment) => establishment.company,
    { eager: false },
  )
  establishments?: EstabelecimentoEntity[]
}
