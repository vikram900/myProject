import { Injectable, CanActivate, ExecutionContext, UnauthorizedException } from '@nestjs/common';
import { MasterkeyProvider } from 'src/app/provider/masterkey/masterkey.service';

@Injectable()
export class MasterKeyGuard implements CanActivate {
  constructor(private readonly masterkeyProvider: MasterkeyProvider) {}

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();
    const headerMasterKey = request.headers['x-master-key'];
    const storedMasterKey = this.masterkeyProvider.getMasterKey();

    if (!headerMasterKey || headerMasterKey !== storedMasterKey) {
      throw new UnauthorizedException('Invalid master key');
    }
    return true;
  }
}
