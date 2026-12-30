import { Controller, Get, Post, Body, Param, HttpCode, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiParam } from '@nestjs/swagger';
import { TranscriptionService } from './transcription.service';
import { TranscriptionStartDto, TranscriptionStopDto } from './dto';

@ApiTags('Transcription (Meetings API)')
@Controller('api/transcription')
export class TranscriptionController {
  constructor(private readonly transcriptionService: TranscriptionService) {}

  @Post('start')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Start real-time transcription for a channel' })
  @ApiResponse({ status: 200, description: 'agentId, status, language, channelName, createTime' })
  async start(@Body() dto: TranscriptionStartDto) {
    return this.transcriptionService.start(dto);
  }

  @Post('stop')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Stop transcription agent' })
  @ApiResponse({ status: 200, description: 'success, message, agentId, stopTime' })
  async stop(@Body() dto: TranscriptionStopDto) {
    return this.transcriptionService.stop(dto.agentId);
  }

  @Get('languages')
  @ApiOperation({ summary: 'Get supported STT languages' })
  @ApiResponse({ status: 200, description: 'languages list' })
  getLanguages() {
    return this.transcriptionService.getLanguages();
  }

  @Get('agents')
  @ApiOperation({ summary: 'Get active transcription agents' })
  @ApiResponse({ status: 200, description: 'agents list' })
  async getAgents() {
    return this.transcriptionService.getAgents();
  }

  @Get(':agentId/data')
  @ApiOperation({ summary: 'Get transcription data for an agent' })
  @ApiParam({ name: 'agentId', description: 'STT agent ID' })
  @ApiResponse({ status: 200, description: 'transcriptions, count, agentId, timestamp' })
  async getData(@Param('agentId') agentId: string) {
    return this.transcriptionService.getData(agentId);
  }
}
