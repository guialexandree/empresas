import { StatusImportacao } from '@/1-domain/models/status-importacao.enum'
import { TipoArquivoImportacao } from '@/1-domain/models/tipo-arquivo-importacao.enum'
export interface ArquivoImportacao {
  type: TipoArquivoImportacao
  location: string
  archive?: string
}
export interface ImportacaoProps {
  id: string
  competencia: string
  status: StatusImportacao
  arquivos: ArquivoImportacao[]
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
