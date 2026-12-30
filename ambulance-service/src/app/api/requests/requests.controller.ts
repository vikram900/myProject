import { Body, Controller, Get, Post, Query, HttpCode, HttpStatus ,Param, Patch, UseGuards} from '@nestjs/common';
import { RequestsService } from './requests.service';
import { AmbulanceRequestCreateDto, AmbulanceRequestGetAll, DoctorResponseDto ,DoctorFcmDto} from './dto';
import { ApiTags, ApiHeader } from '@nestjs/swagger';
import { NotifyService } from 'src/app/services/notifications/notification.service';
import { JwtAuthGuard } from 'src/app/helpers/graurds/auth.gaurd';

@ApiTags('requests')
@Controller('requests')
export class RequestsController {
  constructor(private readonly _requestService: RequestsService,
    private readonly notifyService: NotifyService
  ) {}

  @Post('/')
  // @ApiHeader({
//     name: 'x-access-token',
//     required: true
// })
  // @UseGuards(JwtAuthGuard)
  async add(@Body() model: AmbulanceRequestCreateDto) {
    return this._requestService.create(model);
  }

  @Get('/')
  // @ApiHeader({
//     name: 'x-access-token',
//     required: true
// })
  // @UseGuards(JwtAuthGuard)
  async get(@Query() model: AmbulanceRequestGetAll) {
    return this._requestService.get(model);
  }

  @Patch('/doctor-response')
  // @ApiHeader({
//     name: 'x-access-token',
//     required: true
// })
  // @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  async updateDoctorResponse(@Body() doctorResponse: DoctorResponseDto) {
    return this._requestService.updateDoctorResponse(doctorResponse);
  }
  @Get('/doctor/profile/:id')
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
  async getDoctorFcmTokens(@Body() model: DoctorFcmDto) {
    const [error, data] = await this.notifyService.getDoctorFcmToken(model.userId);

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
