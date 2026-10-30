import { Injectable } from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import { createReadStream } from 'node:fs'
import { join } from 'node:path'
import { Readable } from 'node:stream'
import * as unzipper from 'unzipper'
import { ArquivoImportacao } from '@/1-domain/models/importacao.model'

@Injectable()
export class OrigemImportacaoService {
  constructor(private readonly config: ConfigService) {}

  async open(file: ArquivoImportacao): Promise<Readable> {
    if (!/^[A-Za-z0-9._-]+\.zip$/i.test(file.location))
      throw new Error('Origem de arquivo não permitida')
    const directory = this.config.get<string>('IMPORT_DIR') ?? '/data/imports'
    if (!file.archive) return createReadStream(join(directory, file.location))
    if (!/^[0-9a-f-]{36}\.zip$/i.test(file.archive))
      throw new Error('Arquivo de importação inválido')
    const archive = await unzipper.Open.file(join(directory, file.archive))
    const entry = archive.files.find(
      (item) => item.type === 'File' && item.path === file.location,
    )
    if (!entry)
      throw new Error(`Arquivo interno não encontrado: ${file.location}`)
    return entry.stream()
  }
}
