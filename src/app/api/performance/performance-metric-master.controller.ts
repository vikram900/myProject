import { Controller, Get, Post, Put, Delete, Body, Param, Query, Req, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiParam, ApiHeader } from '@nestjs/swagger';
import { PerformanceMetricMasterService } from './performance-metric-master.service';
import {
  CreatePerformanceMetricMasterDto,
  UpdatePerformanceMetricMasterDto,
} from './dto';
import { JwtAuthGuard } from 'src/app/helpers/graurds/auth.gaurd';
import { OrganizationGuard } from 'src/app/helpers/graurds/organization.guard';

@ApiTags('Performance Metric Master')
@ApiHeader({ name: 'x-access-token', required: true, description: 'JWT (organization role)' })
@Controller('performance/metrics/master')
@UseGuards(JwtAuthGuard, OrganizationGuard)
export class PerformanceMetricMasterController {
  constructor(private readonly metricMasterService: PerformanceMetricMasterService) {}

  @Get()
  @ApiOperation({ summary: 'List all performance metrics (for admin / config)' })
  @ApiResponse({ status: 200, description: 'List of metrics' })
  async findAll(@Req() req: any) {
    const organizationId = req.organizationId ?? req.user?.organizationId;
    const data = await this.metricMasterService.findAll(organizationId);
    return { success: true, message: 'Metrics retrieved', data, count: data.length };
  }

  @Get('active')
  @ApiOperation({ summary: 'List active metrics only (for review form & dashboard)' })
  @ApiResponse({ status: 200, description: 'List of active metrics' })
  async findActive(@Req() req: any) {
    const organizationId = req.organizationId ?? req.user?.organizationId;
    const data = await this.metricMasterService.findActive(organizationId);
    return { success: true, message: 'Active metrics retrieved', data, count: data.length };
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get one metric by metricId' })
  @ApiParam({ name: 'id', description: 'Metric ID' })
  @ApiResponse({ status: 200, description: 'Metric details' })
  @ApiResponse({ status: 404, description: 'Metric not found' })
  async findOne(@Param('id') id: string) {
    const data = await this.metricMasterService.findOne(id);
    return { success: true, message: 'Metric retrieved', data };
  }

  @Post()
  @ApiOperation({ summary: 'Create a new performance metric' })
  @ApiResponse({ status: 201, description: 'Metric created' })
  async create(@Req() req: any, @Body() dto: CreatePerformanceMetricMasterDto) {
    const organizationId = req.organizationId ?? req.user?.organizationId;
    const data = await this.metricMasterService.create({ ...dto, organizationId });
    return { success: true, message: 'Performance metric created', data };
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update a performance metric' })
  @ApiParam({ name: 'id', description: 'Metric ID' })
  @ApiResponse({ status: 200, description: 'Metric updated' })
  async update(@Param('id') id: string, @Body() dto: UpdatePerformanceMetricMasterDto) {
    const data = await this.metricMasterService.update(id, dto);
    return { success: true, message: 'Metric updated', data };
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Soft-delete a performance metric' })
  @ApiParam({ name: 'id', description: 'Metric ID' })
  @ApiResponse({ status: 200, description: 'Metric deleted' })
  async delete(@Param('id') id: string) {
    await this.metricMasterService.delete(id);
    return { success: true, message: 'Metric deleted' };
  }
}
