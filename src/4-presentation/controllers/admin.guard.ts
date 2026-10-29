import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common'
import { timingSafeEqual } from 'node:crypto'

@Injectable()
export class AdminGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const expected = process.env.ADMIN_API_KEY
    const supplied = context.switchToHttp().getRequest().headers['x-admin-key']
    if (!expected || typeof supplied !== 'string')
      throw new UnauthorizedException()
    const a = Buffer.from(expected)
    const b = Buffer.from(supplied)
    if (a.length !== b.length || !timingSafeEqual(a, b))
      throw new UnauthorizedException()
    return true
  }
}
