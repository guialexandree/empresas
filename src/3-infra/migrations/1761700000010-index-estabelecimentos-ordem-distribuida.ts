import { MigrationInterface, QueryRunner } from 'typeorm'

export class IndexEstabelecimentosOrdemDistribuida1761700000010 implements MigrationInterface {
  name = 'IndexEstabelecimentosOrdemDistribuida1761700000010'

  async up(q: QueryRunner): Promise<void> {
    await q.query(`CREATE INDEX idx_est_ordem_distribuida
      ON estabelecimentos (competencia, (md5(cnpj::text) COLLATE "C"), cnpj)`)
  }

  async down(q: QueryRunner): Promise<void> {
    await q.query(`DROP INDEX idx_est_ordem_distribuida`)
  }
}
