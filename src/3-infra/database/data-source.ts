import 'dotenv/config'
import 'reflect-metadata'
import { DataSource } from 'typeorm'
import { CreateBasePublicada1761700000002 } from '@/3-infra/migrations/1761700000002-create-base-publicada'
import { CreateEmpresas1761700000003 } from '@/3-infra/migrations/1761700000003-create-empresas'
import { CreateEstabelecimentos1761700000004 } from '@/3-infra/migrations/1761700000004-create-estabelecimentos'
import { CreateEmpresaLocal1761700000005 } from '@/3-infra/migrations/1761700000005-create-empresa-local'
import { CreateEstabelecimentoLocal1761700000006 } from '@/3-infra/migrations/1761700000006-create-estabelecimento-local'
import { CreateImportacoes1761700000007 } from '@/3-infra/migrations/1761700000007-create-importacoes'
import { CreateExportacoes1761700000008 } from '@/3-infra/migrations/1761700000008-create-exportacoes'
import { CreateExportacaoItens1761700000009 } from '@/3-infra/migrations/1761700000009-create-exportacao-itens'
import { IndexEstabelecimentosOrdemDistribuida1761700000010 } from '@/3-infra/migrations/1761700000010-index-estabelecimentos-ordem-distribuida'
import { AddLimiteRegistrosExportacoes1761700000011 } from '@/3-infra/migrations/1761700000011-add-limite-registros-exportacoes'
import { ExportacaoEntity } from '@/3-infra/database/typeorm/entities/exportacao.entity'
import { ItemExportacaoEntity } from '@/3-infra/database/typeorm/entities/item-exportacao.entity'
import { ImportacaoEntity } from '@/3-infra/database/typeorm/entities/importacao.entity'
import { EmpresaEntity } from '@/3-infra/database/typeorm/entities/empresa.entity'
import { EstabelecimentoEntity } from '@/3-infra/database/typeorm/entities/estabelecimento.entity'
import { BasePublicadaEntity } from '@/3-infra/database/typeorm/entities/base-publicada.entity'

export const dataSource = new DataSource({
  type: 'postgres',
  host: process.env.DATABASE_HOST ?? 'localhost',
  port: Number(process.env.DATABASE_PORT ?? 5432),
  username: process.env.DATABASE_USERNAME ?? 'cnpj',
  password: process.env.DATABASE_PASSWORD ?? 'change-me',
  database: process.env.DATABASE_NAME ?? 'cnpj',
  synchronize: false,
  entities: [
    BasePublicadaEntity,
    EmpresaEntity,
    EstabelecimentoEntity,
    ExportacaoEntity,
    ItemExportacaoEntity,
    ImportacaoEntity,
  ],
  migrations: [
    CreateBasePublicada1761700000002,
    CreateEmpresas1761700000003,
    CreateEstabelecimentos1761700000004,
    CreateEmpresaLocal1761700000005,
    CreateEstabelecimentoLocal1761700000006,
    CreateImportacoes1761700000007,
    CreateExportacoes1761700000008,
    CreateExportacaoItens1761700000009,
    IndexEstabelecimentosOrdemDistribuida1761700000010,
    AddLimiteRegistrosExportacoes1761700000011,
  ],
  extra: { max: 20 },
})
