import { MigrationInterface, QueryRunner } from 'typeorm'

export class CreateImportacoes1761700000007 implements MigrationInterface {
  name = 'CreateImportacoes1761700000007'

  async up(q: QueryRunner): Promise<void> {
    await q.query(`CREATE TABLE importacoes (
      id uuid PRIMARY KEY,
      competencia char(7) NOT NULL,
      status varchar(20) NOT NULL,
      arquivos jsonb NOT NULL,
      arquivos_concluidos jsonb NOT NULL DEFAULT '[]',
      progresso bigint NOT NULL DEFAULT 0,
      total_empresas bigint NOT NULL DEFAULT 0,
      total_estabelecimentos bigint NOT NULL DEFAULT 0,
      erro text,
      tentativas int NOT NULL DEFAULT 0,
      cancelar boolean NOT NULL DEFAULT false,
      criada_em timestamptz NOT NULL DEFAULT now(),
      iniciada_em timestamptz,
      atualizada_em timestamptz NOT NULL DEFAULT now(),
      finalizada_em timestamptz,
      CONSTRAINT importacoes_status_check CHECK (status IN ('PENDING','PROCESSING','COMPLETED','FAILED','CANCELLED'))
    )`)
    await q.query(`CREATE UNIQUE INDEX idx_importacao_ativa ON importacoes (competencia)
      WHERE status IN ('PENDING','PROCESSING','COMPLETED')`)
  }

  async down(q: QueryRunner): Promise<void> {
    await q.query(`DROP TABLE importacoes`)
  }
}
