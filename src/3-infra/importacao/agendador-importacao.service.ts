import { Injectable } from '@nestjs/common'
import { Cron } from '@nestjs/schedule'
import { ImportacaoProcessor } from '@/3-infra/importacao/importacao.processor'

@Injectable()
export class AgendadorImportacao {
  constructor(private readonly processor: ImportacaoProcessor) {}

  @Cron('*/5 * * * * *', { waitForCompletion: true })
  async processarPendentes(): Promise<void> {
    for (;;) {
      if (!(await this.processor.processNext())) return
    }
  }
}
