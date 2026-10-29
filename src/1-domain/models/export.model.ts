export type ExportStatus =
  'PENDING' | 'PROCESSING' | 'COMPLETED' | 'FAILED' | 'CANCELLED'
export interface ExportProps {
  id: string
  status: ExportStatus
  filtros: Record<string, unknown>
  formato: 'CSV'
  competencia: string
  totalRegistros: number
  arquivo: string | null
  iniciadaEm: Date | null
  finalizadaEm: Date | null
  criadaEm: Date
}
