import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';

@Injectable()
export class ServiceKeyGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const req = context.switchToHttp().getRequest();
    const key = req.headers['x-service-key'];

    if (!key || key !== process.env.VIDEO_INTERNAL_TOKEN) {
      throw new UnauthorizedException('Invalid service key');
    }
    return true;
  }
}
