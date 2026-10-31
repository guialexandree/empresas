import { Injectable, Logger } from '@nestjs/common'
import { Client } from 'pg'
import { from as copyFrom } from 'pg-copy-streams'
import { parse } from 'csv-parse'
import * as iconv from 'iconv-lite'
import * as unzipper from 'unzipper'
import { Transform } from 'node:stream'
import { pipeline } from 'node:stream/promises'
import { ArquivoImportacao } from '@/1-domain/models/importacao.model'
import { TipoArquivoImportacao } from '@/1-domain/models/tipo-arquivo-importacao.enum'
import { OrigemImportacaoService } from '@/3-infra/importacao/origem-importacao.service'
import { EmpresaCsvMapper } from '@/3-infra/importacao/mappers/empresa-csv.mapper'
import { EstabelecimentoCsvMapper } from '@/3-infra/importacao/mappers/estabelecimento-csv.mapper'
import { ReceitaCsvMapperBase } from '@/3-infra/importacao/mappers/receita-csv.mapper-base'
import { RemoverNulosCsvTransform } from '@/3-infra/importacao/remover-nulos-csv.transform'

@Injectable()
export class CopiaImportacaoService {
  private readonly logger = new Logger(CopiaImportacaoService.name)

  constructor(
    private readonly source: OrigemImportacaoService,
    private readonly empresaMapper: EmpresaCsvMapper,
    private readonly estabelecimentoMapper: EstabelecimentoCsvMapper,
  ) {}

  async load(
    client: Client,
    competencia: string,
    file: ArquivoImportacao,
    onProgress: (count: number) => Promise<void>,
    targetTable?: string,
  ): Promise<number> {
    const mapper = this.mapperFor(file.type)
    const input = await this.source.open(file)
    const zip = input.pipe(unzipper.Parse({ forceStream: true }))
    input.once('error', (error) => zip.destroy(error))
    let count = 0
    let removedNuls = 0

    try {
      for await (const entry of zip) {
        if (entry.type !== 'File') {
          entry.autodrain()
          continue
        }

        const copy = client.query(copyFrom(mapper.copySql(targetTable)))
        const withoutNuls = new RemoverNulosCsvTransform()
        const mapped = new Transform({
          writableObjectMode: true,
          transform: async (raw: string[], _encoding, callback) => {
            try {
              const row = mapper.toCopyRow(competencia, raw)
              count++
              if (count % 100000 === 0) await onProgress(count)
              callback(null, row)
            } catch (error) {
              callback(error as Error)
            }
          },
        })

        await pipeline(
          entry,
          withoutNuls,
          iconv.decodeStream('latin1'),
          parse({ delimiter: ';', quote: '"', relax_quotes: true }),
          mapped,
          copy,
        )
        removedNuls += withoutNuls.removed
      }

      if (!count) throw new Error('Arquivo ZIP sem linhas de dados')
      if (removedNuls) {
        this.logger.warn(
          `Arquivo ${file.location}: ${removedNuls} byte(s) NUL removido(s) do CSV`,
        )
      }
      return count
    } catch (error) {
      zip.destroy()
      input.destroy()
      throw error
    }
  }

  private mapperFor(type: TipoArquivoImportacao): ReceitaCsvMapperBase {
    switch (type) {
      case TipoArquivoImportacao.EMPRESAS:
        return this.empresaMapper
      case TipoArquivoImportacao.ESTABELECIMENTOS:
        return this.estabelecimentoMapper
      default:
        throw new Error(`Tipo de arquivo de importação inválido: ${type}`)
    }
  }
}
