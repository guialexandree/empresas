import { Module } from '@nestjs/common'
import { ConfigModule } from '@nestjs/config'
import { TypeOrmModule } from '@nestjs/typeorm'
import { dataSource } from '@/3-infra/database/data-source'
import { DatabaseModule } from '@/3-infra/database/database.module'
import { ClienteImportacaoFactory } from '@/3-infra/importacao/cliente-importacao.factory'
import { CopiaImportacaoService } from '@/3-infra/importacao/copia-importacao.service'
import { ImportacaoProcessor } from '@/3-infra/importacao/importacao.processor'
import { OrigemImportacaoService } from '@/3-infra/importacao/origem-importacao.service'
import { EmpresaCsvMapper } from '@/3-infra/importacao/mappers/empresa-csv.mapper'
import { EstabelecimentoCsvMapper } from '@/3-infra/importacao/mappers/estabelecimento-csv.mapper'

@Module({
  imports: [
    ConfigModule.forRoot(),
    TypeOrmModule.forRoot(dataSource.options),
    DatabaseModule,
  ],
  providers: [
    ClienteImportacaoFactory,
    OrigemImportacaoService,
    EmpresaCsvMapper,
    EstabelecimentoCsvMapper,
    CopiaImportacaoService,
    ImportacaoProcessor,
  ],
})
export class ImportacaoWorkerModule {}
