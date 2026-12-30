import { Controller, Get, Post, Body, HttpCode, HttpStatus } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { VendorSettingsService } from './vendor-settings.service';
import { VendorGstSettingsDto, CreateVendorTypeDto } from './dto';

@ApiTags('vendor-settings')
@Controller()
export class VendorSettingsController {
  constructor(private readonly vendorSettingsService: VendorSettingsService) {}

  @Post('vendor-types')
  @HttpCode(HttpStatus.CREATED)
  async createVendorType(@Body() createVendorTypeDto: CreateVendorTypeDto) {
    return await this.vendorSettingsService.createVendorType(createVendorTypeDto);
  }

  @Get('vendor-types')
  @HttpCode(HttpStatus.OK)
  async getVendorTypes() {
    const data = await this.vendorSettingsService.getVendorTypes();
    return { success: true, data };
  }

  @Post('vendor-gst-settings')
  @HttpCode(HttpStatus.OK)
  async saveGstSettings(@Body() gstSettingsDto: VendorGstSettingsDto) {
    return await this.vendorSettingsService.saveGstSettings(gstSettingsDto);
  }
}

