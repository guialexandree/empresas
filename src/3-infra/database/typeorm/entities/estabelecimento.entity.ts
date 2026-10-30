import { Column, Entity, JoinColumn, ManyToOne, PrimaryColumn } from 'typeorm'
import { EmpresaEntity } from '@/3-infra/database/typeorm/entities/empresa.entity'

@Entity('estabelecimentos')
export class EstabelecimentoEntity {
  @PrimaryColumn({ name: 'competencia', type: 'char', length: 7 })
  competencia!: string

  @PrimaryColumn({ name: 'cnpj', type: 'char', length: 14 })
  cnpj!: string

  @Column({ name: 'cnpj_basico', type: 'char', length: 8 })
  cnpjBasico!: string

  @Column({ name: 'cnpj_ordem', type: 'char', length: 4 })
  cnpjOrdem!: string

  @Column({ name: 'cnpj_dv', type: 'char', length: 2 })
  cnpjDv!: string

  @Column({
    name: 'identificador_matriz_filial',
    type: 'varchar',
    length: 1,
    nullable: true,
  })
  identificadorMatrizFilial!: string | null

  @Column({ name: 'nome_fantasia', type: 'text', nullable: true })
  nomeFantasia!: string | null

  @Column({
    name: 'situacao_cadastral',
    type: 'varchar',
    length: 2,
    nullable: true,
  })
  situacaoCadastral!: string | null

  @Column({ name: 'data_situacao_cadastral', type: 'date', nullable: true })
  dataSituacaoCadastral!: string | null

  @Column({
    name: 'motivo_situacao_cadastral',
    type: 'varchar',
    length: 2,
    nullable: true,
  })
  motivoSituacaoCadastral!: string | null

  @Column({ name: 'nome_cidade_exterior', type: 'text', nullable: true })
  nomeCidadeExterior!: string | null

  @Column({ name: 'pais', type: 'varchar', length: 3, nullable: true })
  pais!: string | null

  @Column({ name: 'data_inicio_atividade', type: 'date', nullable: true })
  dataInicioAtividade!: string | null

  @Column({
    name: 'cnae_fiscal_principal',
    type: 'varchar',
    length: 7,
    nullable: true,
  })
  cnaeFiscalPrincipal!: string | null

  @Column({ name: 'cnae_fiscal_secundaria', type: 'text', nullable: true })
  cnaeFiscalSecundaria!: string | null

  @Column({ name: 'tipo_logradouro', type: 'text', nullable: true })
  tipoLogradouro!: string | null

  @Column({ name: 'logradouro', type: 'text', nullable: true })
  logradouro!: string | null

  @Column({ name: 'numero', type: 'text', nullable: true })
  numero!: string | null

  @Column({ name: 'complemento', type: 'text', nullable: true })
  complemento!: string | null

  @Column({ name: 'bairro', type: 'text', nullable: true })
  bairro!: string | null

  @Column({ name: 'cep', type: 'varchar', length: 8, nullable: true })
  cep!: string | null

  @Column({ name: 'uf', type: 'varchar', length: 2, nullable: true })
  uf!: string | null

  @Column({ name: 'municipio', type: 'varchar', length: 4, nullable: true })
  municipio!: string | null

  @Column({ name: 'ddd1', type: 'varchar', length: 4, nullable: true })
  ddd1!: string | null

  @Column({ name: 'telefone1', type: 'varchar', length: 9, nullable: true })
  telefone1!: string | null

  @Column({ name: 'ddd2', type: 'varchar', length: 4, nullable: true })
  ddd2!: string | null

  @Column({ name: 'telefone2', type: 'varchar', length: 9, nullable: true })
  telefone2!: string | null

  @Column({ name: 'ddd_fax', type: 'varchar', length: 4, nullable: true })
  dddFax!: string | null

  @Column({ name: 'fax', type: 'varchar', length: 9, nullable: true })
  fax!: string | null

  @Column({ name: 'correio_eletronico', type: 'text', nullable: true })
  correioEletronico!: string | null

  @Column({ name: 'situacao_especial', type: 'text', nullable: true })
  situacaoEspecial!: string | null

  @Column({ name: 'data_situacao_especial', type: 'date', nullable: true })
  dataSituacaoEspecial!: string | null

  @ManyToOne(() => EmpresaEntity, (company) => company.establishments, {
    eager: false,
  })
  @JoinColumn([
    { name: 'competencia', referencedColumnName: 'competencia' },
    { name: 'cnpj_basico', referencedColumnName: 'cnpjBasico' },
  ])
  company?: EmpresaEntity
}
