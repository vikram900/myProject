import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  Req,
  HttpCode,
  HttpStatus,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiParam, ApiHeader } from '@nestjs/swagger';
import { HolidayService } from './holiday.service';
import { CreateHolidayDto, UpdateHolidayDto } from './dto';
import { JwtAuthGuard } from 'src/app/helpers/graurds/auth.gaurd';
import { OrganizationGuard } from 'src/app/helpers/graurds/organization.guard';

@ApiTags('Holidays')
@ApiHeader({ name: 'x-access-token', required: true, description: 'JWT (organization role)' })
@Controller('holidays')
@UseGuards(JwtAuthGuard, OrganizationGuard)
export class HolidayController {
  constructor(private readonly holidayService: HolidayService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Create holiday' })
  @ApiResponse({ status: 201, description: 'Holiday created' })
  async create(@Req() req: any, @Body() dto: CreateHolidayDto) {
    const organizationId = req.organizationId ?? req.user?.organizationId;
    const holiday = await this.holidayService.create({ ...dto, organizationId });
    return { success: true, message: 'Holiday created', data: holiday };
  }

  @Get()
  @ApiOperation({ summary: 'Get holidays (filter by year)' })
  @ApiResponse({ status: 200, description: 'Holidays list' })
  async findAll(@Req() req: any, @Query('year') year?: string) {
    const organizationId = req.organizationId ?? req.user?.organizationId;
    const y = year ? parseInt(year, 10) : undefined;
    const list = await this.holidayService.findAll(organizationId, y);
    return { success: true, message: 'Holidays retrieved', data: list, count: list.length };
  }

  @Get('export')
  @ApiOperation({ summary: 'Export holidays (filter by year)' })
  @ApiResponse({ status: 200, description: 'Holidays export' })
  async export(@Req() req: any, @Query('year') year?: string) {
    const organizationId = req.organizationId ?? req.user?.organizationId;
    const y = year ? parseInt(year, 10) : undefined;
    const list = await this.holidayService.export(organizationId, y);
    return { success: true, message: 'Holidays export', data: list, count: list.length };
  }

  @Put(':id')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Update holiday' })
  @ApiParam({ name: 'id', description: 'Holiday ID' })
  @ApiResponse({ status: 200, description: 'Holiday updated' })
  async update(@Param('id') id: string, @Body() dto: UpdateHolidayDto) {
    const holiday = await this.holidayService.update(id, dto);
    return { success: true, message: 'Holiday updated', data: holiday };
  }

  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Delete holiday (soft delete)' })
  @ApiParam({ name: 'id', description: 'Holiday ID' })
  @ApiResponse({ status: 200, description: 'Holiday deleted' })
  async delete(@Param('id') id: string) {
    const holiday = await this.holidayService.delete(id);
    return { success: true, message: 'Holiday deleted', data: holiday };
  }
}
