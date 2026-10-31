import { Injectable } from '@nestjs/common'
import { Cron } from '@nestjs/schedule'
import { ExportacaoProcessor } from '@/3-infra/exportacao/exportacao.processor'

@Injectable()
export class AgendadorExportacao {
  constructor(private readonly processor: ExportacaoProcessor) {}

  @Cron('*/5 * * * * *', { waitForCompletion: true })
  async processarPendentes(): Promise<void> {
    for (;;) {
      if (!(await this.processor.processNext())) return
    }
  }
}
