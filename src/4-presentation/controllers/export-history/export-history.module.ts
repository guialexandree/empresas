import { Module } from '@nestjs/common'
import { ExportHistoryController } from '@/4-presentation/controllers/export-history/export-history.controller'
import { GetCnpjExportHistoryQueryHandler } from '@/2-application/export-history/queries/get-cnpj-export-history/get-cnpj-export-history.query'

@Module({
  controllers: [ExportHistoryController],
  providers: [GetCnpjExportHistoryQueryHandler],
})
export class ExportHistoryModule {}
