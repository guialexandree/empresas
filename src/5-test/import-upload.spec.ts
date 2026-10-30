import { BadRequestException, ExecutionContext } from '@nestjs/common'
import { CallHandler } from '@nestjs/common'
import { mkdtemp, rm, stat, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { lastValueFrom, throwError } from 'rxjs'
import {
  CriarImportacaoCommand,
  CriarImportacaoCommandHandler,
} from '@/2-application/importacao/commands/criar-importacao/criar-importacao.command'
import { IUnitOfWork } from '@/3-infra/database/unit-of-work'
import { ArquivoImportacaoService } from '@/3-infra/importacao/arquivo-importacao.service'
import { DescobertaArquivosImportacaoService } from '@/3-infra/importacao/descoberta-arquivos-importacao.service'
import { LimparArquivoImportacaoInterceptor } from '@/4-presentation/controllers/importacao/limpar-arquivo-importacao.interceptor'

describe('upload de importação', () => {
  it('remove o ZIP permanente e não cria job quando a descoberta falha', async () => {
    const archive = '00000000-0000-4000-8000-000000000000.zip'
    const salvar = jest.fn().mockResolvedValue(archive)
    const remove = jest.fn().mockResolvedValue(undefined)
    const descobrir = jest
      .fn()
      .mockRejectedValue(new BadRequestException('ZIP inválido'))
    const save = jest.fn()
    const uow = {
      manager: { getRepository: () => ({ save }) },
    } as unknown as IUnitOfWork
    const archives = { salvar, remove } as unknown as ArquivoImportacaoService
    const descoberta = {
      descobrir,
    } as unknown as DescobertaArquivosImportacaoService
    const handler = new CriarImportacaoCommandHandler(uow, archives, descoberta)
    const upload = { path: '/tmp/upload', size: 123 }

    await expect(
      handler.execute(new CriarImportacaoCommand('2026-10', upload)),
    ).rejects.toBeInstanceOf(BadRequestException)
    expect(salvar).toHaveBeenCalledWith(upload)
    expect(descobrir).toHaveBeenCalledWith(archive)
    expect(remove).toHaveBeenCalledWith(archive)
    expect(save).not.toHaveBeenCalled()
  })

  it('remove o arquivo temporário se a validação interrompe o Command', async () => {
    const directory = await mkdtemp(join(tmpdir(), 'importacao-upload-'))
    const path = join(directory, 'temporario')
    await writeFile(path, 'zip')
    const context = {
      switchToHttp: () => ({ getRequest: () => ({ file: { path, size: 3 } }) }),
    } as unknown as ExecutionContext
    const next = {
      handle: () => throwError(() => new Error('validação rejeitada')),
    } as CallHandler

    try {
      await expect(
        lastValueFrom(
          new LimparArquivoImportacaoInterceptor().intercept(context, next),
        ),
      ).rejects.toThrow('validação rejeitada')
      await expect(stat(path)).rejects.toMatchObject({ code: 'ENOENT' })
    } finally {
      await rm(directory, { recursive: true, force: true })
    }
  })
})
