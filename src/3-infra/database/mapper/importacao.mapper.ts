import { Importacao } from '@/1-domain/entities/importacao/importacao'
import { ImportacaoEntity } from '@/3-infra/database/typeorm/entities/importacao.entity'

export class ImportacaoMapper {
  toPersistence(importacao: Importacao): Partial<ImportacaoEntity> {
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
