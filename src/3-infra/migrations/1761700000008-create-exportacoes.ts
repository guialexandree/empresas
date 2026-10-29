import { MigrationInterface, QueryRunner } from 'typeorm'

export class CreateExportacoes1761700000008 implements MigrationInterface {
  name = 'CreateExportacoes1761700000008'

  async up(q: QueryRunner): Promise<void> {
    await q.query(`CREATE TABLE exportacoes (
      id uuid PRIMARY KEY,
      status varchar(20) NOT NULL,
      filtros jsonb NOT NULL,
      formato varchar(10) NOT NULL,
      colunas jsonb NOT NULL,
      competencia char(7) NOT NULL,
      excluir_dias int,
      referencia_em timestamptz NOT NULL,
      total_registros bigint NOT NULL DEFAULT 0,
      progresso bigint NOT NULL DEFAULT 0,
      arquivo text,
      erro text,
      cancelar boolean NOT NULL DEFAULT false,
      criada_em timestamptz NOT NULL DEFAULT now(),
      iniciada_em timestamptz,
      atualizada_em timestamptz NOT NULL DEFAULT now(),
      finalizada_em timestamptz,
      CONSTRAINT exportacoes_status_check CHECK (status IN ('PENDING','PROCESSING','COMPLETED','FAILED','CANCELLED'))
    )`)
    await q.query(`CREATE INDEX idx_exportacoes_status ON exportacoes (status, criada_em)`)
  }

  async down(q: QueryRunner): Promise<void> {
    await q.query(`DROP TABLE exportacoes`)
  }
}
