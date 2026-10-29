import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common'
import { Response } from 'express'
import { DomainValidationError } from '@/1-domain/errors'

@Catch()
export class HttpExceptionResponse implements ExceptionFilter {
  private readonly logger = new Logger(HttpExceptionResponse.name)

  catch(exception: unknown, host: ArgumentsHost) {
    if (host.getType() !== 'http') throw exception

    const response = host.switchToHttp().getResponse<Response>()
    if (
      !response ||
      typeof response.status !== 'function' ||
      typeof response.json !== 'function'
    )
      throw exception

    if (exception instanceof DomainValidationError) {
      this.logger.verbose(exception.message)
      return response.status(HttpStatus.BAD_REQUEST).json({
        success: false,
        message: 'Erro de validação',
        data: null,
        error: exception.falhas,
      })
    }

    const status =
      exception instanceof HttpException
        ? exception.getStatus()
        : HttpStatus.INTERNAL_SERVER_ERROR
    const error =
      exception instanceof HttpException ? exception.getResponse() : null

    if (status >= HttpStatus.INTERNAL_SERVER_ERROR) {
      if (exception instanceof Error)
        this.logger.error(exception.message, exception.stack)
      else this.logger.error('Exceção não identificada')
    }

    return response.status(status).json({
      success: false,
      message:
        status === HttpStatus.INTERNAL_SERVER_ERROR
          ? 'Erro interno do servidor'
          : exception instanceof HttpException
            ? exception.message
            : 'Erro desconhecido',
      data: null,
      error,
    })
  }
}
