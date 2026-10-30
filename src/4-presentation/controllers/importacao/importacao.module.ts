import { Module } from '@nestjs/common'
import { ConfigModule } from '@nestjs/config'
import { ImportacaoController } from '@/4-presentation/controllers/importacao/importacao.controller'
import { CriarImportacaoCommandHandler } from '@/2-application/importacao/commands/criar-importacao/criar-importacao.command'
import { CriarImportacaoCommandValidator } from '@/2-application/importacao/commands/criar-importacao/criar-importacao.validator'
import { ReprocessarImportacaoCommandHandler } from '@/2-application/importacao/commands/reprocessar-importacao/reprocessar-importacao.command'
import { CancelarImportacaoCommandHandler } from '@/2-application/importacao/commands/cancelar-importacao/cancelar-importacao.command'
import { ReverterImportacaoCommandHandler } from '@/2-application/importacao/commands/reverter-importacao/reverter-importacao.command'
import { GetImportacaoQueryHandler } from '@/2-application/importacao/queries/get-importacao/get-importacao.query'
import { GetImportacoesQueryHandler } from '@/2-application/importacao/queries/get-importacoes/get-importacoes.query'
import { ReprocessarImportacaoCommandValidator } from '@/2-application/importacao/commands/reprocessar-importacao/reprocessar-importacao.validator'
import { CancelarImportacaoCommandValidator } from '@/2-application/importacao/commands/cancelar-importacao/cancelar-importacao.validator'
import { ReverterImportacaoCommandValidator } from '@/2-application/importacao/commands/reverter-importacao/reverter-importacao.validator'
import { ArquivoImportacaoService } from '@/3-infra/importacao/arquivo-importacao.service'
import { DescobertaArquivosImportacaoService } from '@/3-infra/importacao/descoberta-arquivos-importacao.service'
import { LimparArquivoImportacaoInterceptor } from '@/4-presentation/controllers/importacao/limpar-arquivo-importacao.interceptor'

@Module({
  imports: [ConfigModule.forRoot()],
  controllers: [ImportacaoController],
  providers: [
    ArquivoImportacaoService,
    LimparArquivoImportacaoInterceptor,
    DescobertaArquivosImportacaoService,
    CriarImportacaoCommandHandler,
    CriarImportacaoCommandValidator,
    ReprocessarImportacaoCommandHandler,
    ReprocessarImportacaoCommandValidator,
    CancelarImportacaoCommandHandler,
    CancelarImportacaoCommandValidator,
    ReverterImportacaoCommandHandler,
    ReverterImportacaoCommandValidator,
    GetImportacaoQueryHandler,
    GetImportacoesQueryHandler,
  ],
})
export class ImportacaoModule {}
