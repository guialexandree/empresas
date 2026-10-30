import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common'
import { Request } from 'express'
import { unlink } from 'node:fs/promises'
import { Observable, concatMap, dematerialize, materialize } from 'rxjs'
import { ArquivoImportacaoEnviado } from '@/3-infra/importacao/arquivo-importacao.service'

@Injectable()
export class LimparArquivoImportacaoInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const request = context
      .switchToHttp()
      .getRequest<Request & { file?: ArquivoImportacaoEnviado }>()

    return next.handle().pipe(
      materialize(),
      concatMap(async (notification) => {
        if (notification.kind !== 'N' && request.file?.path)
          await unlink(request.file.path).catch(() => undefined)
        return notification
      }),
      dematerialize(),
    )
  }
}
