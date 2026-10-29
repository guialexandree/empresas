import 'reflect-metadata'
import { Module } from '@nestjs/common'
import { NestFactory } from '@nestjs/core'
import { TypeOrmModule } from '@nestjs/typeorm'
import { dataSource } from '@/data-source'
import { ImportProcessor } from '@/3-infra/import/import.processor'

@Module({
  imports: [TypeOrmModule.forRoot(dataSource.options)],
  providers: [ImportProcessor],
})
class ImportWorkerModule {}

async function main() {
  const app = await NestFactory.createApplicationContext(ImportWorkerModule)
  app.enableShutdownHooks()
  const processor = app.get(ImportProcessor)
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
