import 'reflect-metadata'
import { NestFactory } from '@nestjs/core'
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger'
import { AppModule } from '@/app.module'
import { ValidationPipe } from '@nestjs/common'
import { HttpExceptionResponse } from '@/3-infra/middlewares'

async function main() {
  const app = await NestFactory.create(AppModule)
  app.enableShutdownHooks()
  app.useGlobalPipes(
    new ValidationPipe({
      transform: true,
      whitelist: true,
      forbidNonWhitelisted: true,
    }),
  )
  app.useGlobalFilters(new HttpExceptionResponse())
  const config = new DocumentBuilder()
    .setTitle('CNPJ API')
    .setDescription(
      'Consulta de empresas e estabelecimentos, importações e exportações de dados do CNPJ',
    )
    .setVersion('1.0')
    .addApiKey(
      { type: 'apiKey', in: 'header', name: 'x-admin-key' },
      'admin-key',
    )
    .build()
  SwaggerModule.setup('/', app, SwaggerModule.createDocument(app, config))
  await app.listen(Number(process.env.PORT ?? 3000), '0.0.0.0')
}
void main()
