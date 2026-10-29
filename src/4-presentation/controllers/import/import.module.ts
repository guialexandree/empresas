import { Module } from '@nestjs/common'
import { ImportController } from '@/4-presentation/controllers/import/import.controller'
import { CreateImportCommandHandler } from '@/2-application/import/commands/create-import/create-import.command'
import { CreateImportCommandValidator } from '@/2-application/import/commands/create-import/create-import.validator'
import { RetryImportCommandHandler } from '@/2-application/import/commands/retry-import/retry-import.command'
import { CancelImportCommandHandler } from '@/2-application/import/commands/cancel-import/cancel-import.command'
import { RollbackImportCommandHandler } from '@/2-application/import/commands/rollback-import/rollback-import.command'
import { GetImportQueryHandler } from '@/2-application/import/queries/get-import/get-import.query'
import { GetImportsQueryHandler } from '@/2-application/import/queries/get-imports/get-imports.query'
import { RetryImportCommandValidator } from '@/2-application/import/commands/retry-import/retry-import.validator'
import { CancelImportCommandValidator } from '@/2-application/import/commands/cancel-import/cancel-import.validator'
import { RollbackImportCommandValidator } from '@/2-application/import/commands/rollback-import/rollback-import.validator'

@Module({
  controllers: [ImportController],
  providers: [
    CreateImportCommandHandler,
    CreateImportCommandValidator,
    RetryImportCommandHandler,
    RetryImportCommandValidator,
    CancelImportCommandHandler,
    CancelImportCommandValidator,
    RollbackImportCommandHandler,
    RollbackImportCommandValidator,
    GetImportQueryHandler,
    GetImportsQueryHandler,
  ],
})
export class ImportModule {}
