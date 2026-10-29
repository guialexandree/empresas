import { MigrationInterface, QueryRunner } from 'typeorm'

export class CreateEmpresas1761700000003 implements MigrationInterface {
  name = 'CreateEmpresas1761700000003'

  async up(q: QueryRunner): Promise<void> {
    await q.query(`CREATE EXTENSION IF NOT EXISTS pg_trgm`)
    await q.query(`CREATE TABLE empresas (
      competencia char(7) NOT NULL,
      cnpj_basico char(8) NOT NULL,
      razao_social text NOT NULL,
      natureza_juridica varchar(4),
      qualificacao_responsavel varchar(2),
      capital_social numeric(18,2),
      porte varchar(2),
      ente_federativo_responsavel text,
      PRIMARY KEY (competencia, cnpj_basico)
    )`)
    await q.query(`CREATE INDEX idx_empresas_razao ON empresas USING gin (razao_social gin_trgm_ops)`)
    await q.query(`CREATE INDEX idx_empresas_porte ON empresas (competencia, porte, cnpj_basico)`)
    await q.query(`CREATE INDEX idx_empresas_capital ON empresas (competencia, capital_social)`)
  }

  async down(q: QueryRunner): Promise<void> {
    await q.query(`DROP TABLE empresas`)
  }
}
