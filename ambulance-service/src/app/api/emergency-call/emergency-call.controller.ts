import { Body, Controller, Post, UseGuards } from '@nestjs/common';
import { EmergencyCallDto } from './emergency-call.dto';
import { EmergencyCallService } from './emergency-call.service';
import { ApiTags, ApiHeader } from '@nestjs/swagger';
import { JwtAuthGuard } from 'src/app/helpers/graurds/auth.gaurd';

@ApiTags('emergency-call')
@Controller('emergency-call')
export class EmergencyCallController {
  constructor(private readonly emergencyCallService: EmergencyCallService) {}

  @Post()
  // @ApiHeader({
//     name: 'x-access-token',
//     required: true
// })
  // @UseGuards(JwtAuthGuard)
  async sendEmergencyCall(@Body() payload: EmergencyCallDto) {
    return this.emergencyCallService.sendEmergencyCallSms(payload);
  }
}