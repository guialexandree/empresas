import 'reflect-metadata'
import { Module } from '@nestjs/common'
import { NestFactory } from '@nestjs/core'
import { TypeOrmModule } from '@nestjs/typeorm'
import { dataSource } from '@/data-source'
import { ExportProcessor } from '@/3-infra/export/export.processor'

@Module({
  imports: [TypeOrmModule.forRoot(dataSource.options)],
  providers: [ExportProcessor],
})
class ExportWorkerModule {}

async function main() {
  const app = await NestFactory.createApplicationContext(ExportWorkerModule)
  app.enableShutdownHooks()
  const processor = app.get(ExportProcessor)
  const interval = Number(process.env.WORKER_POLL_MS ?? 5000)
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
