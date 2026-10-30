import { Injectable } from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import { Client } from 'pg'

@Injectable()
export class ClienteImportacaoFactory {
  constructor(private readonly config: ConfigService) {}

  create(): Client {
    return new Client({
      host: this.config.get<string>('DATABASE_HOST'),
      port: Number(this.config.get<string>('DATABASE_PORT') ?? 5432),
      user: this.config.get<string>('DATABASE_USERNAME'),
      password: this.config.get<string>('DATABASE_PASSWORD'),
      database: this.config.get<string>('DATABASE_NAME'),
    })
  }
}
