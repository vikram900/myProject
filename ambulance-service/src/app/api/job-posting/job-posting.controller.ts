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
import { JobPostingService } from './job-posting.service';
import { CreateJobPostingDto, UpdateJobPostingDto } from './dto';
import { JobPostingStatus } from 'src/app/schema/job-posting.schema';
import { JwtAuthGuard } from 'src/app/helpers/graurds/auth.gaurd';
import { OrganizationGuard } from 'src/app/helpers/graurds/organization.guard';

@ApiTags('Job Postings')
@ApiHeader({ name: 'x-access-token', required: true, description: 'JWT (organization role)' })
@Controller('job-postings')
@UseGuards(JwtAuthGuard, OrganizationGuard)
export class JobPostingController {
  constructor(private readonly jobPostingService: JobPostingService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Create job posting' })
  @ApiResponse({ status: 201, description: 'Job posting created' })
  async create(@Req() req: any, @Body() dto: CreateJobPostingDto) {
    const organizationId = req.organizationId ?? req.user?.organizationId;
    const jobPosting = await this.jobPostingService.create({ ...dto, organizationId });
    return { success: true, message: 'Job posting created', data: jobPosting };
  }

  @Get()
  @ApiOperation({ summary: 'Get job postings by organization (multi-tenant)' })
  @ApiResponse({ status: 200, description: 'Job postings list' })
  async findAll(@Req() req: any, @Query('status') status?: JobPostingStatus) {
    const organizationId = req.organizationId ?? req.user?.organizationId;
    const list = await this.jobPostingService.findAll(organizationId, status);
    return {
      success: true,
      message: 'Job postings retrieved',
      data: list,
      count: list.length,
    };
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get job posting by ID' })
  @ApiParam({ name: 'id', description: 'Job posting ID' })
  @ApiResponse({ status: 200, description: 'Job posting details' })
  async findOne(@Param('id') id: string) {
    const jobPosting = await this.jobPostingService.findOne(id);
    return {
      success: true,
      message: 'Job posting retrieved',
      data: jobPosting,
    };
  }

  @Put(':id')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Update job posting' })
  @ApiParam({ name: 'id', description: 'Job posting ID' })
  @ApiResponse({ status: 200, description: 'Job posting updated' })
  async update(@Param('id') id: string, @Body() dto: UpdateJobPostingDto) {
    const jobPosting = await this.jobPostingService.update(id, dto);
    return {
      success: true,
      message: 'Job posting updated',
      data: jobPosting,
    };
  }

  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Delete job posting (soft delete)' })
  @ApiParam({ name: 'id', description: 'Job posting ID' })
  @ApiResponse({ status: 200, description: 'Job posting deleted' })
  async delete(@Param('id') id: string) {
    const jobPosting = await this.jobPostingService.delete(id);
    return {
      success: true,
      message: 'Job posting deleted',
      data: jobPosting,
    };
  }
}
