import { StatusExportacao } from '@/1-domain/models/status-exportacao.enum'
export interface ExportacaoProps {
  id: string
  status: StatusExportacao
  filtros: Record<string, unknown>
  formato: 'CSV' | 'TXT'
  competencia: string
  totalRegistros: number
  arquivo: string | null
  iniciadaEm: Date | null
  finalizadaEm: Date | null
  criadaEm: Date
}
