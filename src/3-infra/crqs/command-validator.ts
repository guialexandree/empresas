import { Injectable, SetMetadata, Type } from '@nestjs/common'
import { ModuleRef, Reflector } from '@nestjs/core'
import { Command, CommandBus } from '@nestjs/cqrs'

export interface ICommandValidator<T> {
  validate(command: T): Promise<void> | void
}
export const COMMAND_VALIDATOR_METADATA = 'COMMAND_VALIDATOR_METADATA'
export function CommandValidator<T>(validator: Type<ICommandValidator<T>>) {
  return SetMetadata(COMMAND_VALIDATOR_METADATA, validator)
}

@Injectable()
export class ValidatingCommandBus {
  constructor(
    private readonly bus: CommandBus,
    private readonly reflector: Reflector,
    private readonly moduleRef: ModuleRef,
  ) {}
  async execute<T>(command: Command<T>): Promise<T> {
    const type = this.reflector.get<Type<ICommandValidator<typeof command>>>(
      COMMAND_VALIDATOR_METADATA,
      command.constructor,
    )
    if (type)
      await this.moduleRef.get(type, { strict: false }).validate(command)
    return this.bus.execute(command)
  }
}
