import { Module } from '@nestjs/common'
import { EstablishmentController } from '@/4-presentation/controllers/establishment/establishment.controller'
import { GetEstablishmentQueryHandler } from '@/2-application/establishment/queries/get-establishment/get-establishment.query'
import { GetEstablishmentsQueryHandler } from '@/2-application/establishment/queries/get-establishments/get-establishments.query'

@Module({
  controllers: [EstablishmentController],
  providers: [
    GetEstablishmentQueryHandler,
    GetEstablishmentsQueryHandler,
  ],
})
export class EstablishmentModule {}
