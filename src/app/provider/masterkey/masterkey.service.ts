import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class MasterkeyProvider {
  constructor(private readonly configService: ConfigService) {}

  getMasterKey(): string {
    return this.configService.get<string>('MASTER_PASSWORD');
  }
}

