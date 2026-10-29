import { Export } from '@/1-domain/entities/export/export'
import { ExportStatus } from '@/1-domain/models/export.model'
import { ExportEntity } from '@/3-infra/database/typeorm/entities/export.entity'

export class ExportMapper {
  toDomain(entity: ExportEntity): Export {
    return Export.restaurar({
      id: entity.id,
      status: entity.status as ExportStatus,
      filtros: entity.filtros,
      formato: entity.formato as 'CSV',
      competencia: entity.competencia,
      totalRegistros: Number(entity.totalRegistros),
      arquivo: entity.arquivo,
      iniciadaEm: entity.iniciadaEm,
      finalizadaEm: entity.finalizadaEm,
      criadaEm: entity.criadaEm,
    })
  }
  toPersistence(
    exportacao: Export,
    extras: {
      colunas: string[]
      excluirDias: number | null
      referenciaEm: Date
    },
  ): Partial<ExportEntity> {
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
      referenciaEm: extras.referenciaEm,
      progresso: '0',
      erro: null,
      cancelar: false,
      atualizadaEm: exportacao.criadaEm,
    }
  }
}
