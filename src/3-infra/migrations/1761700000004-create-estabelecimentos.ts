import { MigrationInterface, QueryRunner } from 'typeorm'

export class CreateEstabelecimentos1761700000004 implements MigrationInterface {
  name = 'CreateEstabelecimentos1761700000004'

  async up(q: QueryRunner): Promise<void> {
    await q.query(`CREATE TABLE estabelecimentos (
      competencia char(7) NOT NULL,
      cnpj_basico char(8) NOT NULL,
      cnpj_ordem char(4) NOT NULL,
      cnpj_dv char(2) NOT NULL,
      cnpj char(14) NOT NULL,
      identificador_matriz_filial varchar(1),
      nome_fantasia text,
      situacao_cadastral varchar(2),
      data_situacao_cadastral date,
      motivo_situacao_cadastral varchar(2),
      nome_cidade_exterior text,
      pais varchar(3),
      data_inicio_atividade date,
      cnae_fiscal_principal varchar(7),
      cnae_fiscal_secundaria text,
      tipo_logradouro text,
      logradouro text,
      numero text,
      complemento text,
      bairro text,
      cep varchar(8),
      uf varchar(2),
      municipio varchar(4),
      ddd1 varchar(4),
      telefone1 varchar(9),
      ddd2 varchar(4),
      telefone2 varchar(9),
      ddd_fax varchar(4),
      fax varchar(9),
      correio_eletronico text,
      situacao_especial text,
      data_situacao_especial date,
      PRIMARY KEY (competencia, cnpj),
      CONSTRAINT estabelecimento_empresa_fk FOREIGN KEY (competencia, cnpj_basico)
        REFERENCES empresas (competencia, cnpj_basico) DEFERRABLE INITIALLY DEFERRED
    )`)
    await q.query(`CREATE INDEX idx_est_cnpj_basico ON estabelecimentos (competencia, cnpj_basico)`)
    await q.query(`CREATE INDEX idx_est_uf_municipio ON estabelecimentos (competencia, uf, municipio, cnpj)`)
    await q.query(`CREATE INDEX idx_est_cnae ON estabelecimentos (competencia, cnae_fiscal_principal, cnpj)`)
    await q.query(`CREATE INDEX idx_est_situacao ON estabelecimentos (competencia, situacao_cadastral, cnpj)`)
    await q.query(`CREATE INDEX idx_est_abertura ON estabelecimentos (competencia, data_inicio_atividade, cnpj)`)
    await q.query(`CREATE INDEX idx_est_fantasia ON estabelecimentos USING gin (nome_fantasia gin_trgm_ops)`)
  }

  async down(q: QueryRunner): Promise<void> {
    await q.query(`DROP TABLE estabelecimentos`)
  }
}
