import { Global, Module } from '@nestjs/common'
import { IUnitOfWork, TypeOrmUnitOfWork } from '@/3-infra/database/unit-of-work'

@Global()
@Module({
  providers: [
    TypeOrmUnitOfWork,
    { provide: IUnitOfWork, useExisting: TypeOrmUnitOfWork },
  ],
  exports: [IUnitOfWork],
})
export class DatabaseModule {}
