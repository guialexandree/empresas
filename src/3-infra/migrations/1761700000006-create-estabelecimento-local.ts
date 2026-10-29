import { MigrationInterface, QueryRunner } from 'typeorm'

export class CreateEstabelecimentoLocal1761700000006 implements MigrationInterface {
  name = 'CreateEstabelecimentoLocal1761700000006'

  async up(q: QueryRunner): Promise<void> {
    await q.query(`CREATE TABLE estabelecimento_local (
      cnpj char(14) PRIMARY KEY,
      cnpj_basico char(8) NOT NULL,
      dados jsonb NOT NULL DEFAULT '{}',
      criada_em timestamptz NOT NULL DEFAULT now(),
      atualizada_em timestamptz NOT NULL DEFAULT now()
    )`)
    await q.query(`CREATE INDEX idx_est_local_basico ON estabelecimento_local (cnpj_basico)`)
  }

  async down(q: QueryRunner): Promise<void> {
    await q.query(`DROP TABLE estabelecimento_local`)
  }
}
