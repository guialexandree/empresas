import { Module } from '@nestjs/common'
import { EstabelecimentoController } from '@/4-presentation/controllers/estabelecimento/estabelecimento.controller'
import { GetEstabelecimentoQueryHandler } from '@/2-application/estabelecimento/queries/get-estabelecimento/get-estabelecimento.query'
import { GetEstabelecimentosQueryHandler } from '@/2-application/estabelecimento/queries/get-estabelecimentos/get-estabelecimentos.query'

@Module({
  controllers: [EstabelecimentoController],
  providers: [GetEstabelecimentoQueryHandler, GetEstabelecimentosQueryHandler],
})
export class EstabelecimentoModule {}
