import { Controller, Get, Post, Patch, Body, Param, Query, HttpCode, HttpStatus } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { RenewalService } from './renewal.service';
import { CreateRenewalDto } from './dto';

@ApiTags('renewal')
@Controller('renewals')
export class RenewalController {
  constructor(private readonly renewalService: RenewalService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async createRenewal(@Body() createRenewalDto: CreateRenewalDto) {
    return await this.renewalService.createRenewal(createRenewalDto);
  }

  @Get('upcoming')
  @HttpCode(HttpStatus.OK)
  async getUpcomingRenewals() {
    const data = await this.renewalService.getUpcomingRenewals();
    return { success: true, data };
  }

  @Patch(':renewal_id/status')
  @HttpCode(HttpStatus.OK)
  async updateRenewalStatus(
    @Param('renewal_id') renewal_id: string,
    @Body() body: { status: string },
  ) {
    return await this.renewalService.updateRenewalStatus(renewal_id, body.status);
  }
}

