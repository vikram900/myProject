import { Controller, Get, Post, Put, Delete, Body, Param, Query, HttpCode, HttpStatus } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { VendorCategoryService } from './vendor-category.service';
import { CreateVendorCategoryDto, UpdateVendorCategoryDto, VendorCategoryQueryDto } from './dto';

@ApiTags('vendor-category')
@Controller('vendor-category')
export class VendorCategoryController {
  constructor(private readonly vendorCategoryService: VendorCategoryService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async createVendorCategory(@Body() createVendorCategoryDto: CreateVendorCategoryDto) {
    return await this.vendorCategoryService.createVendorCategory(createVendorCategoryDto);
  }

  @Get()
  @HttpCode(HttpStatus.OK)
  async getAllVendorCategories(@Query() query: VendorCategoryQueryDto) {
    return await this.vendorCategoryService.getAllVendorCategories(query);
  }

  @Get(':categoryId')
  @HttpCode(HttpStatus.OK)
  async getVendorCategoryById(@Param('categoryId') categoryId: string) {
    return await this.vendorCategoryService.getVendorCategoryById(categoryId);
  }

  @Put(':categoryId')
  @HttpCode(HttpStatus.OK)
  async updateVendorCategory(
    @Param('categoryId') categoryId: string,
    @Body() updateVendorCategoryDto: UpdateVendorCategoryDto,
  ) {
    return await this.vendorCategoryService.updateVendorCategory(categoryId, updateVendorCategoryDto);
  }

  @Delete(':categoryId')
  @HttpCode(HttpStatus.OK)
  async deleteVendorCategory(@Param('categoryId') categoryId: string) {
    return await this.vendorCategoryService.deleteVendorCategory(categoryId);
  }
}

