import { Body, Controller, Get, Param,Post, UseGuards } from '@nestjs/common';
import { NotifyService } from '../../services/notifications/notification.service';
import { ApiTags, ApiHeader } from '@nestjs/swagger';
import { JwtAuthGuard } from 'src/app/helpers/graurds/auth.gaurd';

@ApiTags('doctor')
@Controller('doctor')
export class DoctorController {
  constructor(private readonly notifyService: NotifyService) {}

  @Get('profile/:id')
  // @ApiHeader({
//     name: 'x-access-token',
//     required: true
// })
  // @UseGuards(JwtAuthGuard)
  async getDoctorProfile(@Param('id') id: string) {
    const [error, data] = await this.notifyService.getDoctorProfile(id);
    
    if (error) {
      return {
        success: false,
        message: 'Failed to fetch doctor profile',
        error: error.message
      };
    }

    return {
      success: true,
      data: data
    };
  }
  @Post('doctor/fcmToken')
  // @ApiHeader({
//     name: 'x-access-token',
//     required: true
// })
  // @UseGuards(JwtAuthGuard)
  async getDoctorFcmTokens(@Body('ids') ids: string[]) {
    const [error, data] = await this.notifyService.getDoctorFcmToken(ids);

    if (error) {
      return {
        success: false,
        message: 'Failed to fetch doctor FCM tokens',
        error: error.message,
      };
    }

    return {
      success: true,
      data: data,
    };
  }
} 
