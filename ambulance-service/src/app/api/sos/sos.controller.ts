import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { ApiHeader, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Request } from 'express';
import { JwtAuthGuard } from 'src/app/helpers/graurds/auth.gaurd';
import { SosService } from './sos.service';
import { CreateSosDto } from './dto';

@ApiTags('SOS Emergency')
@Controller('sos')
export class SosController {
  constructor(private readonly sosService: SosService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @UseGuards(JwtAuthGuard)
  @ApiHeader({ name: 'x-access-token', required: true })
  @ApiOperation({ summary: 'Create SOS and broadcast to nearby ambulance drivers' })
  async create(@Req() req: Request, @Body() body: CreateSosDto) {
    return this.sosService.create(req['user'] as any, body);
  }

  @Post(':sosId/rebroadcast')
  @HttpCode(HttpStatus.OK)
  @UseGuards(JwtAuthGuard)
  @ApiHeader({ name: 'x-access-token', required: true })
  @ApiOperation({
    summary: 'Expand radius and notify additional drivers (same requester only)',
  })
  async rebroadcast(@Req() req: Request, @Param('sosId') sosId: string) {
    return this.sosService.rebroadcast(sosId, req['user'] as any);
  }

  @Post(':sosId/accept')
  @HttpCode(HttpStatus.OK)
  @UseGuards(JwtAuthGuard)
  @ApiHeader({ name: 'x-access-token', required: true })
  @ApiOperation({ summary: 'Driver accepts SOS (first wins)' })
  async accept(@Req() req: Request, @Param('sosId') sosId: string) {
    return this.sosService.accept(sosId, req['user'] as any);
  }

  @Get(':sosId')
  @HttpCode(HttpStatus.OK)
  @UseGuards(JwtAuthGuard)
  @ApiHeader({ name: 'x-access-token', required: true })
  @ApiOperation({ summary: 'Get SOS details (requester or involved driver)' })
  async getById(@Req() req: Request, @Param('sosId') sosId: string) {
    return this.sosService.getById(sosId, req['user'] as any);
  }
}
