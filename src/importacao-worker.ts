import 'reflect-metadata'
import { ConfigService } from '@nestjs/config'
import { NestFactory } from '@nestjs/core'
import { ImportacaoWorkerModule } from '@/3-infra/importacao/importacao-worker.module'
import { ImportacaoProcessor } from '@/3-infra/importacao/importacao.processor'

async function main() {
  const app = await NestFactory.createApplicationContext(ImportacaoWorkerModule)
  app.enableShutdownHooks()
  const processor = app.get(ImportacaoProcessor)
  const interval = Number(app.get(ConfigService).get('WORKER_POLL_MS') ?? 5000)
  while (true) {
    try {
      if (!(await processor.processNext()))
        await new Promise((resolve) => setTimeout(resolve, interval))
    } catch (error) {
      console.error(error)
      await new Promise((resolve) => setTimeout(resolve, interval))
    }
  }
}
void main()
