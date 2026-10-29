import { MigrationInterface, QueryRunner } from 'typeorm'

export class CreateBasePublicada1761700000002 implements MigrationInterface {
  name = 'CreateBasePublicada1761700000002'

  async up(q: QueryRunner): Promise<void> {
    await q.query(`CREATE TABLE base_publicada (
      id smallint PRIMARY KEY CHECK (id=1),
      competencia char(7),
      publicada_em timestamptz
    )`)
    await q.query(`INSERT INTO base_publicada (id) VALUES (1)`)
  }

  async down(q: QueryRunner): Promise<void> {
    await q.query(`DROP TABLE base_publicada`)
  }
}
