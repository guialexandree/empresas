import { Exportacao } from '@/1-domain/entities/exportacao/exportacao'
import { ExportacaoEntity } from '@/3-infra/database/typeorm/entities/exportacao.entity'

export class ExportacaoMapper {
  toDomain(entity: ExportacaoEntity): Exportacao {
    return Exportacao.restaurar({
      id: entity.id,
      status: entity.status,
      filtros: entity.filtros,
      formato: entity.formato as 'CSV' | 'TXT',
      competencia: entity.competencia,
      totalRegistros: Number(entity.totalRegistros),
      arquivo: entity.arquivo,
      iniciadaEm: entity.iniciadaEm,
      finalizadaEm: entity.finalizadaEm,
      criadaEm: entity.criadaEm,
    })
  }
  toPersistence(
    exportacao: Exportacao,
    extras: {
      colunas: string[]
      excluirDias: number | null
      limiteRegistros: number | null
      referenciaEm: Date
    },
  ): Partial<ExportacaoEntity> {
    return {
      id: exportacao.id,
      status: exportacao.status,
      filtros: exportacao.filtros,
      formato: exportacao.formato,
      competencia: exportacao.competencia,
      totalRegistros: String(exportacao.totalRegistros),
      arquivo: exportacao.arquivo,
      iniciadaEm: exportacao.iniciadaEm,
      finalizadaEm: exportacao.finalizadaEm,
      criadaEm: exportacao.criadaEm,
      colunas: extras.colunas,
      excluirDias: extras.excluirDias,
      limiteRegistros: extras.limiteRegistros,
      referenciaEm: extras.referenciaEm,
      progresso: '0',
      erro: null,
      cancelar: false,
      atualizadaEm: exportacao.criadaEm,
    }
  }
}
