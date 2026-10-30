import { BadRequestException, Injectable, OnModuleInit } from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import { randomUUID } from 'node:crypto'
import { mkdir, rename, unlink } from 'node:fs/promises'
import { join } from 'node:path'

export type ArquivoImportacaoEnviado = { path: string; size: number }

@Injectable()
export class ArquivoImportacaoService implements OnModuleInit {
  constructor(private readonly config: ConfigService) {}

  private get directory(): string {
    return this.config.get<string>('IMPORT_DIR') ?? '/data/imports'
  }

  async onModuleInit(): Promise<void> {
    await mkdir(this.directory, { recursive: true })
  }

  async salvar(upload?: ArquivoImportacaoEnviado): Promise<string> {
    if (!upload?.path) throw new BadRequestException('Envie um arquivo ZIP')
    if (!upload.size) {
      await unlink(upload.path).catch(() => undefined)
      throw new BadRequestException('Arquivo ZIP vazio')
    }

    const archive = `${randomUUID()}.zip`
    const path = join(this.directory, archive)
    try {
      await rename(upload.path, path)
    } catch (error) {
      await unlink(upload.path).catch(() => undefined)
      throw error
    }

    return archive
  }

  async remove(archive: string): Promise<void> {
    await unlink(join(this.directory, archive)).catch(() => undefined)
  }
}
