import { Controller, Get, Post, Body, HttpCode, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { AgoraService } from './agora.service';
import { GenerateTokensDto } from './dto';

@ApiTags('Meetings API')
@Controller('api')
export class MeetingsApiController {
  constructor(private readonly agoraService: AgoraService) {}

  @Get('health')
  @ApiOperation({ summary: 'Health check (meetings API)' })
  @ApiResponse({ status: 200, description: 'Service status and Agora/STT config' })
  getHealth() {
    return this.agoraService.getHealthInfo();
  }

  @Post('generate-tokens')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Generate RTC token (meetings style: channelName, optional uid/role)' })
  @ApiResponse({ status: 200, description: 'rtcToken, uid, appId, channelName, expiresAt' })
  async generateTokens(@Body() dto: GenerateTokensDto) {
    return this.agoraService.generateTokensMeetingsStyle(dto);
  }
}
