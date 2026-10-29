import { Global, Module } from '@nestjs/common'
import { CqrsModule as NestCqrsModule } from '@nestjs/cqrs'
import { ValidatingCommandBus } from '@/3-infra/crqs/command-validator'

@Global()
@Module({
  imports: [NestCqrsModule.forRoot()],
  providers: [ValidatingCommandBus],
  exports: [ValidatingCommandBus, NestCqrsModule],
})
export class CqrsModule {}
