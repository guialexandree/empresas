export type ImportStatus =
  'PENDING' | 'PROCESSING' | 'COMPLETED' | 'FAILED' | 'CANCELLED'
export interface ImportFile {
  type: 'companies' | 'establishments'
  location: string
}
export interface ImportProps {
  id: string
  competencia: string
  status: ImportStatus
  arquivos: ImportFile[]
  arquivosConcluidos: string[]
  progresso: number
  totalEmpresas: number
  totalEstabelecimentos: number
  erro: string | null
  tentativas: number
  cancelar: boolean
  criadaEm: Date
  iniciadaEm: Date | null
  atualizadaEm: Date
  finalizadaEm: Date | null
}
