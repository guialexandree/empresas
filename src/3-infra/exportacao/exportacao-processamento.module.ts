import { Module } from '@nestjs/common'
import { ExportacaoProcessor } from '@/3-infra/exportacao/exportacao.processor'
import { AgendadorExportacao } from '@/3-infra/exportacao/agendador-exportacao.service'
import { DatabaseModule } from '@/3-infra/database/database.module'

@Module({
  imports: [DatabaseModule],
  providers: [ExportacaoProcessor, AgendadorExportacao],
})
export class ExportacaoProcessamentoModule {}
