import { Controller, Get, Post, Put, Patch, Body, Param, HttpCode, HttpStatus } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { VendorManagementService } from './vendor-management.service';
import { CreateVendorDto, UpdateVendorDto } from './dto';

@ApiTags('vendor-management')
@Controller('vendors')
export class VendorManagementController {
  constructor(private readonly vendorManagementService: VendorManagementService) {}

 

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async createVendor(@Body() createVendorDto: CreateVendorDto) {
    return await this.vendorManagementService.createVendor(createVendorDto);
  }

  @Get()
  @HttpCode(HttpStatus.OK)
  async getAllVendors() {
    const data = await this.vendorManagementService.getAllVendors();
    return { success: true, data };
  }

  @Put(':vendor_id')
  @HttpCode(HttpStatus.OK)
  async updateVendor(
    @Param('vendor_id') vendor_id: string,
    @Body() updateVendorDto: UpdateVendorDto,
  ) {
    return await this.vendorManagementService.updateVendor(vendor_id, updateVendorDto);
  }

  @Patch(':vendor_id/status')
  @HttpCode(HttpStatus.OK)
  async updateVendorStatus(
    @Param('vendor_id') vendor_id: string,
    @Body() body: { status: string },
  ) {
    return await this.vendorManagementService.updateVendorStatus(vendor_id, body.status);
  }
}

