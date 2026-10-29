import { MigrationInterface, QueryRunner } from 'typeorm'

export class CreateEmpresaLocal1761700000005 implements MigrationInterface {
  name = 'CreateEmpresaLocal1761700000005'

  async up(q: QueryRunner): Promise<void> {
    await q.query(`CREATE TABLE empresa_local (
      cnpj_basico char(8) PRIMARY KEY,
      dados jsonb NOT NULL DEFAULT '{}',
      criada_em timestamptz NOT NULL DEFAULT now(),
      atualizada_em timestamptz NOT NULL DEFAULT now()
    )`)
  }

  async down(q: QueryRunner): Promise<void> {
    await q.query(`DROP TABLE empresa_local`)
  }
}
