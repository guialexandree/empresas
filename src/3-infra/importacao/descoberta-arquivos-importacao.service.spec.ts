import { BadRequestException } from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import * as unzipper from 'unzipper'
import { TipoArquivoImportacao } from '@/1-domain/models/tipo-arquivo-importacao.enum'
import { DescobertaArquivosImportacaoService } from '@/3-infra/importacao/descoberta-arquivos-importacao.service'

describe('descoberta de arquivos no ZIP de importação', () => {
  const config = new ConfigService({ IMPORT_DIR: '/tmp/imports' })
  const service = new DescobertaArquivosImportacaoService(config)
  const arquivo = '00000000-0000-4000-8000-000000000000.zip'

  afterEach(() => jest.restoreAllMocks())

  function simularZip(nomes: string[]): void {
    jest.spyOn(unzipper.Open, 'file').mockResolvedValue({
      files: nomes.map((path) => ({ type: 'File', path })),
    } as unknown as Awaited<ReturnType<typeof unzipper.Open.file>>)
  }

  it('identifica os dois layouts e associa cada arquivo ao ZIP enviado', async () => {
    simularZip(['Empresas0.zip', 'Estabelecimentos0.zip'])

    await expect(service.descobrir(arquivo)).resolves.toEqual([
      {
        type: TipoArquivoImportacao.EMPRESAS,
        location: 'Empresas0.zip',
        archive: arquivo,
      },
      {
        type: TipoArquivoImportacao.ESTABELECIMENTOS,
        location: 'Estabelecimentos0.zip',
        archive: arquivo,
      },
    ])
  })

  it('recusa ZIP sem os dois layouts ou com nomes duplicados', async () => {
    simularZip(['Empresas0.zip'])
    await expect(service.descobrir(arquivo)).rejects.toBeInstanceOf(
      BadRequestException,
    )

    jest.restoreAllMocks()
    simularZip(['Empresas0.zip', 'empresas0.zip', 'Estabelecimentos0.zip'])
    await expect(service.descobrir(arquivo)).rejects.toBeInstanceOf(
      BadRequestException,
    )
  })
})
