import { Controller, Post, Body, HttpStatus, HttpCode, BadRequestException, Get, Param, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiHeader } from '@nestjs/swagger';
import { SendNotificationDto,CallLinkDto,CallLinkCreateDto } from './dto';
import { NotificationService } from './notification.service';
import { JwtAuthGuard } from 'src/app/helpers/graurds/auth.gaurd';
@ApiTags('notification')
@Controller('notification')
export class NotificationController {
  constructor(private readonly NotificationService: NotificationService) {}
  @Post('/msg91/send')
  // @ApiHeader({
//     name: 'x-access-token',
//     required: true
// })
  // @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  async sendNoti(@Body() model: SendNotificationDto) {
    return await this.NotificationService.sendNoti(model);
  }

  @Post('call-links')
  // @ApiHeader({
//     name: 'x-access-token',
//     required: true
// })
  // @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Process call links' })
  @ApiResponse({ status: 200, description: 'Call links processed successfully' })
  @ApiResponse({ status: 400, description: 'Invalid request or unverified phone numbers' })
  async processCallLinks(@Body() model: CallLinkCreateDto) {
    try {
      const result = await this.NotificationService.VideoCallCreate(model );
      return {
        message: 'Call links processed successfully',
        data: result
      };
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }

  @Get('/short-url/:shortUrlId')
  // @ApiHeader({
//     name: 'x-access-token',
//     required: true
// })
  // @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Get data by short URL ID' })
  @ApiResponse({ status: 200, description: 'Data retrieved successfully' })
  @ApiResponse({ status: 400, description: 'Short URL not found or expired' })
  async getByShortUrlId(@Param('shortUrlId') shortUrlId: string) {
    try {
      return await this.NotificationService.getByShortUrlId(shortUrlId);
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }
}
