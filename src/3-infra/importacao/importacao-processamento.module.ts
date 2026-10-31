import { Module } from '@nestjs/common'
import { DatabaseModule } from '@/3-infra/database/database.module'
import { AgendadorImportacao } from '@/3-infra/importacao/agendador-importacao.service'
import { CopiaImportacaoService } from '@/3-infra/importacao/copia-importacao.service'
import { ImportacaoProcessor } from '@/3-infra/importacao/importacao.processor'
import { OrigemImportacaoService } from '@/3-infra/importacao/origem-importacao.service'
import { EmpresaCsvMapper } from '@/3-infra/importacao/mappers/empresa-csv.mapper'
import { EstabelecimentoCsvMapper } from '@/3-infra/importacao/mappers/estabelecimento-csv.mapper'

@Module({
  imports: [DatabaseModule],
  providers: [
    OrigemImportacaoService,
    EmpresaCsvMapper,
    EstabelecimentoCsvMapper,
    CopiaImportacaoService,
    ImportacaoProcessor,
    AgendadorImportacao,
  ],
})
export class ImportacaoProcessamentoModule {}
