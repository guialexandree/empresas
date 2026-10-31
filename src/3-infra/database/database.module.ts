import { Global, Module } from '@nestjs/common'
import { IUnitOfWork, TypeOrmUnitOfWork } from '@/3-infra/database/unit-of-work'
import { ClientePgFactory } from '@/3-infra/database/cliente-pg-factory.service'

@Global()
@Module({
  providers: [
    TypeOrmUnitOfWork,
    ClientePgFactory,
    { provide: IUnitOfWork, useExisting: TypeOrmUnitOfWork },
  ],
  exports: [IUnitOfWork, ClientePgFactory],
})
export class DatabaseModule {}
