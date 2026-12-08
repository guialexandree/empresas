import { MigrationInterface, QueryRunner } from 'typeorm'

export class AddLimiteRegistrosExportacoes1761700000011 implements MigrationInterface {
  name = 'AddLimiteRegistrosExportacoes1761700000011'

  async up(q: QueryRunner): Promise<void> {
    await q.query(`ALTER TABLE exportacoes ADD COLUMN limite_registros int`)
  }

  async down(q: QueryRunner): Promise<void> {
    await q.query(`ALTER TABLE exportacoes DROP COLUMN limite_registros`)
  }
}
