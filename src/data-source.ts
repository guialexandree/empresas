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
import { CompanyLocalEntity } from '@/3-infra/database/typeorm/entities/company-local.entity'
import { EstablishmentLocalEntity } from '@/3-infra/database/typeorm/entities/establishment-local.entity'
import { ExportEntity } from '@/3-infra/database/typeorm/entities/export.entity'
import { ExportItemEntity } from '@/3-infra/database/typeorm/entities/export-item.entity'
import { ImportEntity } from '@/3-infra/database/typeorm/entities/import.entity'
import { CompanyEntity } from '@/3-infra/database/typeorm/entities/company.entity'
import { EstablishmentEntity } from '@/3-infra/database/typeorm/entities/establishment.entity'

export const dataSource = new DataSource({
  type: 'postgres',
  host: process.env.DATABASE_HOST ?? 'localhost',
  port: Number(process.env.DATABASE_PORT ?? 5432),
  username: process.env.DATABASE_USERNAME ?? 'cnpj',
  password: process.env.DATABASE_PASSWORD ?? 'change-me',
  database: process.env.DATABASE_NAME ?? 'cnpj',
  synchronize: false,
  entities: [
    CompanyEntity,
    EstablishmentEntity,
    CompanyLocalEntity,
    EstablishmentLocalEntity,
    ExportEntity,
    ExportItemEntity,
    ImportEntity,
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
  ],
  extra: { max: 20 },
})

