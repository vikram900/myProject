import { Controller, Get, Post, Put, Delete, Body, Param, Query, Req, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiParam, ApiHeader } from '@nestjs/swagger';
import { PerformanceReviewService } from './performance-review.service';
import {
  CreatePerformanceReviewDto,
  UpdatePerformanceReviewDto,
  PerformanceReviewQueryDto,
} from './dto';
import { JwtAuthGuard } from 'src/app/helpers/graurds/auth.gaurd';
import { OrganizationGuard } from 'src/app/helpers/graurds/organization.guard';

@ApiTags('Performance Management')
@ApiHeader({ name: 'x-access-token', required: true, description: 'JWT (organization role)' })
@Controller('performance')
@UseGuards(JwtAuthGuard, OrganizationGuard)
export class PerformanceReviewController {
  constructor(private readonly performanceReviewService: PerformanceReviewService) {}

  @Get('summary')
  @ApiOperation({ summary: 'Performance Management summary (Avg Rating, Completed/Pending, Top Performers)' })
  @ApiResponse({ status: 200, description: 'Summary for dashboard' })
  async getSummary(@Req() req: any) {
    const organizationId = req.organizationId ?? req.user?.organizationId;
    const data = await this.performanceReviewService.getPerformanceSummary(organizationId);
    return { success: true, message: 'Performance summary retrieved', data };
  }

  @Get('metrics')
  @ApiOperation({ summary: 'Performance metrics (Patient Satisfaction, Task Completion, etc.)' })
  @ApiResponse({ status: 200, description: 'Metrics as percentages' })
  async getMetrics(@Req() req: any, @Query('employeeId') employeeId?: string) {
    const organizationId = req.organizationId ?? req.user?.organizationId;
    const data = await this.performanceReviewService.getPerformanceMetrics(organizationId, employeeId);
    return { success: true, message: 'Performance metrics retrieved', data };
  }

  @Get('reviews')
  @ApiOperation({ summary: 'List employee performance reviews' })
  @ApiResponse({ status: 200, description: 'List of reviews with optional filters' })
  async getReviews(@Req() req: any, @Query() query: PerformanceReviewQueryDto) {
    const organizationId = req.organizationId ?? req.user?.organizationId;
    const data = await this.performanceReviewService.getReviews({ ...query, organizationId });
    return { success: true, message: 'Reviews retrieved', data, count: data.length };
  }

  @Post('reviews')
  @ApiOperation({ summary: 'Schedule/Create a performance review' })
  @ApiResponse({ status: 201, description: 'Review created' })
  async createReview(@Req() req: any, @Body() dto: CreatePerformanceReviewDto) {
    const organizationId = req.organizationId ?? req.user?.organizationId;
    const data = await this.performanceReviewService.create({ ...dto, organizationId });
    return { success: true, message: 'Performance review created', data };
  }

  @Get('reviews/:id')
  @ApiOperation({ summary: 'Get a single performance review' })
  @ApiParam({ name: 'id', description: 'Review ID (Mongo _id)' })
  @ApiResponse({ status: 200, description: 'Review details' })
  @ApiResponse({ status: 404, description: 'Review not found' })
  async getOneReview(@Param('id') id: string) {
    const data = await this.performanceReviewService.findOne(id);
    return { success: true, message: 'Review retrieved', data };
  }

  @Put('reviews/:id')
  @ApiOperation({ summary: 'Update a performance review' })
  @ApiParam({ name: 'id', description: 'Review ID' })
  @ApiResponse({ status: 200, description: 'Review updated' })
  async updateReview(@Param('id') id: string, @Body() dto: UpdatePerformanceReviewDto) {
    const data = await this.performanceReviewService.update(id, dto);
    return { success: true, message: 'Review updated', data };
  }

  @Delete('reviews/:id')
  @ApiOperation({ summary: 'Delete (soft) a performance review' })
  @ApiParam({ name: 'id', description: 'Review ID' })
  @ApiResponse({ status: 200, description: 'Review deleted' })
  async deleteReview(@Param('id') id: string) {
    await this.performanceReviewService.delete(id);
    return { success: true, message: 'Review deleted' };
  }
}
