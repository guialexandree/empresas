import { Module } from '@nestjs/common'
import { ExportacaoController } from '@/4-presentation/controllers/exportacao/exportacao.controller'
import { CriarExportacaoCommandHandler } from '@/2-application/exportacao/commands/criar-exportacao/criar-exportacao.command'
import { CriarExportacaoCommandValidator } from '@/2-application/exportacao/commands/criar-exportacao/criar-exportacao.validator'
import { CancelarExportacaoCommandHandler } from '@/2-application/exportacao/commands/cancelar-exportacao/cancelar-exportacao.command'
import { GetPreviaExportacaoQueryHandler } from '@/2-application/exportacao/queries/get-previa-exportacao/get-previa-exportacao.query'
import { GetExportacoesQueryHandler } from '@/2-application/exportacao/queries/get-exportacoes/get-exportacoes.query'
import { GetExportacaoQueryHandler } from '@/2-application/exportacao/queries/get-exportacao/get-exportacao.query'
import { GetItensExportacaoQueryHandler } from '@/2-application/exportacao/queries/get-itens-exportacao/get-itens-exportacao.query'
import { CancelarExportacaoCommandValidator } from '@/2-application/exportacao/commands/cancelar-exportacao/cancelar-exportacao.validator'
import { ReprocessarExportacaoCommandHandler } from '@/2-application/exportacao/commands/reprocessar-exportacao/reprocessar-exportacao.command'
import { ReprocessarExportacaoCommandValidator } from '@/2-application/exportacao/commands/reprocessar-exportacao/reprocessar-exportacao.validator'
import { ExcluirExportacaoCommandHandler } from '@/2-application/exportacao/commands/excluir-exportacao/excluir-exportacao.command'
import { ExcluirExportacaoCommandValidator } from '@/2-application/exportacao/commands/excluir-exportacao/excluir-exportacao.validator'

@Module({
  controllers: [ExportacaoController],
  providers: [
    CriarExportacaoCommandHandler,
    CriarExportacaoCommandValidator,
    CancelarExportacaoCommandHandler,
    CancelarExportacaoCommandValidator,
    ReprocessarExportacaoCommandHandler,
    ReprocessarExportacaoCommandValidator,
    ExcluirExportacaoCommandHandler,
    ExcluirExportacaoCommandValidator,
    GetPreviaExportacaoQueryHandler,
    GetExportacoesQueryHandler,
    GetExportacaoQueryHandler,
    GetItensExportacaoQueryHandler,
  ],
})
export class ExportacaoModule {}
