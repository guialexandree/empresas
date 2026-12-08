import { FiltrosExportacaoDto } from '@/2-application/exportacao/queries/get-previa-exportacao/get-previa-exportacao.dto'

export interface CriarExportacaoDto {
  filters: FiltrosExportacaoDto
  excludeExportedWithinDays?: number
  maxRecords?: number
  format: 'CSV' | 'TXT'
  columns: string[]
}
