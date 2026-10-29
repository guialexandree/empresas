import { Module } from '@nestjs/common'
import { ExportController } from '@/4-presentation/controllers/export/export.controller'
import { CreateExportCommandHandler } from '@/2-application/export/commands/create-export/create-export.command'
import { CreateExportCommandValidator } from '@/2-application/export/commands/create-export/create-export.validator'
import { CancelExportCommandHandler } from '@/2-application/export/commands/cancel-export/cancel-export.command'
import { GetExportPreviewQueryHandler } from '@/2-application/export/queries/get-export-preview/get-export-preview.query'
import { GetExportsQueryHandler } from '@/2-application/export/queries/get-exports/get-exports.query'
import { GetExportQueryHandler } from '@/2-application/export/queries/get-export/get-export.query'
import { GetExportItemsQueryHandler } from '@/2-application/export/queries/get-export-items/get-export-items.query'
import { CancelExportCommandValidator } from '@/2-application/export/commands/cancel-export/cancel-export.validator'
import { RetryExportCommandHandler } from '@/2-application/export/commands/retry-export/retry-export.command'
import { RetryExportCommandValidator } from '@/2-application/export/commands/retry-export/retry-export.validator'

@Module({
  controllers: [ExportController],
  providers: [
    CreateExportCommandHandler,
    CreateExportCommandValidator,
    CancelExportCommandHandler,
    CancelExportCommandValidator,
    RetryExportCommandHandler,
    RetryExportCommandValidator,
    GetExportPreviewQueryHandler,
    GetExportsQueryHandler,
    GetExportQueryHandler,
    GetExportItemsQueryHandler,
  ],
})
export class ExportModule {}
