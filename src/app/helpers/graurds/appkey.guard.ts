import { Injectable, CanActivate, ExecutionContext, UnauthorizedException } from '@nestjs/common';
import { AppKeyService } from "src/app/api/app-key/app-key.service";


@Injectable()
export class AppKeyGuard implements CanActivate {
  constructor(private readonly appKeyService: AppKeyService) {}

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();
    const headerAppKey = request.headers['x-app-key'];
    const storedAppKey = this.appKeyService.getAppKey(headerAppKey);

    if (!headerAppKey || headerAppKey !== storedAppKey) {
      throw new UnauthorizedException('Invalid master key');
    }
    return true;
  }
}