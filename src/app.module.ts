import { Module } from '@nestjs/common'
import { TypeOrmModule } from '@nestjs/typeorm'
import { dataSource } from '@/data-source'
import { CqrsModule } from '@/3-infra/crqs/cqrs.module'
import { DatabaseModule } from '@/3-infra/database/database.module'
import { CompanyModule } from '@/4-presentation/controllers/company/company.module'
import { EstablishmentModule } from '@/4-presentation/controllers/establishment/establishment.module'
import { AdminGuard } from '@/4-presentation/controllers/admin.guard'
import { ImportModule } from '@/4-presentation/controllers/import/import.module'
import { ExportModule } from '@/4-presentation/controllers/export/export.module'
import { ExportHistoryModule } from '@/4-presentation/controllers/export-history/export-history.module'

@Module({
  imports: [
    TypeOrmModule.forRoot(dataSource.options),
    DatabaseModule,
    CqrsModule,
    CompanyModule,
    EstablishmentModule,
    ImportModule,
    ExportModule,
    ExportHistoryModule,
  ],
  providers: [AdminGuard],
})
export class AppModule {}
