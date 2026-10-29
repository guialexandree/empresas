import { Import } from '@/1-domain/entities/import/import'
import { ImportEntity } from '@/3-infra/database/typeorm/entities/import.entity'

export class ImportMapper {
  toPersistence(importacao: Import): Partial<ImportEntity> {
    return {
      id: importacao.id,
      competencia: importacao.competencia,
      status: importacao.status,
      arquivos: [...importacao.arquivos],
      arquivosConcluidos: [...importacao.arquivosConcluidos],
      progresso: String(importacao.progresso),
      totalEmpresas: String(importacao.totalEmpresas),
      totalEstabelecimentos: String(importacao.totalEstabelecimentos),
      erro: importacao.erro,
      tentativas: importacao.tentativas,
      cancelar: importacao.cancelar,
      criadaEm: importacao.criadaEm,
      iniciadaEm: importacao.iniciadaEm,
      atualizadaEm: importacao.atualizadaEm,
      finalizadaEm: importacao.finalizadaEm,
    }
  }
}
