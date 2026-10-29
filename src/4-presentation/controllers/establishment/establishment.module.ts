import { Module } from '@nestjs/common'
import { EstablishmentController } from '@/4-presentation/controllers/establishment/establishment.controller'
import { CreateEstablishmentCommandHandler } from '@/2-application/establishment/commands/create-establishment/create-establishment.command'
import { CreateEstablishmentCommandValidator } from '@/2-application/establishment/commands/create-establishment/create-establishment.validator'
import { UpdateEstablishmentCommandHandler } from '@/2-application/establishment/commands/update-establishment/update-establishment.command'
import { UpdateEstablishmentCommandValidator } from '@/2-application/establishment/commands/update-establishment/update-establishment.validator'
import { GetEstablishmentQueryHandler } from '@/2-application/establishment/queries/get-establishment/get-establishment.query'
import { GetEstablishmentsQueryHandler } from '@/2-application/establishment/queries/get-establishments/get-establishments.query'

@Module({
  controllers: [EstablishmentController],
  providers: [
    CreateEstablishmentCommandHandler,
    CreateEstablishmentCommandValidator,
    UpdateEstablishmentCommandHandler,
    UpdateEstablishmentCommandValidator,
    GetEstablishmentQueryHandler,
    GetEstablishmentsQueryHandler,
  ],
})
export class EstablishmentModule {}
