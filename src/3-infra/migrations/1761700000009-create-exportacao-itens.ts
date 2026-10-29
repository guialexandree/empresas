import { MigrationInterface, QueryRunner } from 'typeorm'

export class CreateExportacaoItens1761700000009 implements MigrationInterface {
  name = 'CreateExportacaoItens1761700000009'

  async up(q: QueryRunner): Promise<void> {
    await q.query(`CREATE TABLE exportacao_itens (
      id uuid NOT NULL DEFAULT gen_random_uuid(),
      exportacao_id uuid NOT NULL REFERENCES exportacoes(id) ON DELETE CASCADE,
      cnpj char(14) NOT NULL,
      exportado_em timestamptz NOT NULL,
      CONSTRAINT exportacao_itens_pkey PRIMARY KEY (id),
      CONSTRAINT exportacao_itens_job_cnpj_unique UNIQUE (exportacao_id, cnpj)
    )`)
    await q.query(`CREATE INDEX idx_exportacao_itens_cnpj_data ON exportacao_itens (cnpj, exportado_em DESC)`)
  }

  async down(q: QueryRunner): Promise<void> {
    await q.query(`DROP TABLE exportacao_itens`)
  }
}
