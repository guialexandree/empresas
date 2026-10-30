import { BadRequestException, Injectable } from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import { join } from 'node:path'
import * as unzipper from 'unzipper'
import { ArquivoImportacao } from '@/1-domain/models/importacao.model'
import { TipoArquivoImportacao } from '@/1-domain/models/tipo-arquivo-importacao.enum'

@Injectable()
export class DescobertaArquivosImportacaoService {
  constructor(private readonly config: ConfigService) {}

  async descobrir(archive: string): Promise<ArquivoImportacao[]> {
    if (!/^[0-9a-f-]{36}\.zip$/i.test(archive))
      throw new BadRequestException('Arquivo de importação inválido')

    const directory = this.config.get<string>('IMPORT_DIR') ?? '/data/imports'
    let files: ArquivoImportacao[]
    try {
      const zip = await unzipper.Open.file(join(directory, archive))
      files = zip.files.flatMap((entry): ArquivoImportacao[] => {
        if (entry.type !== 'File') return []
        if (/^Empresas\d+\.zip$/i.test(entry.path))
          return [
            {
              type: TipoArquivoImportacao.EMPRESAS,
              location: entry.path,
              archive,
            },
          ]
        if (/^Estabelecimentos\d+\.zip$/i.test(entry.path))
          return [
            {
              type: TipoArquivoImportacao.ESTABELECIMENTOS,
              location: entry.path,
              archive,
            },
          ]
        return []
      })
    } catch {
      throw new BadRequestException('Arquivo ZIP inválido')
    }

    if (
      !files.some((file) => file.type === TipoArquivoImportacao.EMPRESAS) ||
      !files.some(
        (file) => file.type === TipoArquivoImportacao.ESTABELECIMENTOS,
      ) ||
      new Set(files.map((file) => file.location.toLowerCase())).size !==
        files.length
    )
      throw new BadRequestException(
        'ZIP deve conter arquivos Empresas*.zip e Estabelecimentos*.zip sem duplicatas',
      )

    return files
  }
}
