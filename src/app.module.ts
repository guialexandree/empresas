import { Module } from '@nestjs/common'
import { ConfigModule } from '@nestjs/config'
import { ScheduleModule } from '@nestjs/schedule'
import { TypeOrmModule } from '@nestjs/typeorm'
import { dataSource } from '@/3-infra/database/data-source'
import { CqrsModule } from '@/3-infra/crqs/cqrs.module'
import { DatabaseModule } from '@/3-infra/database/database.module'
import { EmpresaModule } from '@/4-presentation/controllers/empresa/empresa.module'
import { EstabelecimentoModule } from '@/4-presentation/controllers/estabelecimento/estabelecimento.module'
import { AdminGuard } from '@/4-presentation/controllers/admin.guard'
import { ImportacaoModule } from '@/4-presentation/controllers/importacao/importacao.module'
import { ExportacaoModule } from '@/4-presentation/controllers/exportacao/exportacao.module'
import { ImportacaoProcessamentoModule } from '@/3-infra/importacao/importacao-processamento.module'
import { ExportacaoProcessamentoModule } from '@/3-infra/exportacao/exportacao-processamento.module'

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRoot(dataSource.options),
    ScheduleModule.forRoot(),
    DatabaseModule,
    CqrsModule,
    EmpresaModule,
    EstabelecimentoModule,
    ImportacaoModule,
    ExportacaoModule,
    ImportacaoProcessamentoModule,
    ExportacaoProcessamentoModule,
  ],
  providers: [AdminGuard],
})
export class AppModule {}
