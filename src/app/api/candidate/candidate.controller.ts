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
import { CandidateService } from './candidate.service';
import { CreateCandidateDto, UpdateCandidateDto } from './dto';
import { CandidateStatus } from 'src/app/schema/candidate.schema';
import { JwtAuthGuard } from 'src/app/helpers/graurds/auth.gaurd';
import { OrganizationGuard } from 'src/app/helpers/graurds/organization.guard';

@ApiTags('Candidates')
@ApiHeader({ name: 'x-access-token', required: true, description: 'JWT (organization role)' })
@Controller('candidates')
@UseGuards(JwtAuthGuard, OrganizationGuard)
export class CandidateController {
  constructor(private readonly candidateService: CandidateService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Create candidate (apply to job)' })
  @ApiResponse({ status: 201, description: 'Candidate created' })
  async create(@Req() req: any, @Body() dto: CreateCandidateDto) {
    const organizationId = req.organizationId ?? req.user?.organizationId;
    const candidate = await this.candidateService.create({ ...dto, organizationId });
    return { success: true, message: 'Candidate created', data: candidate };
  }

  @Get()
  @ApiOperation({ summary: 'Get candidates by organization (multi-tenant)' })
  @ApiResponse({ status: 200, description: 'Candidates list' })
  async findAll(
    @Req() req: any,
    @Query('jobPostingId') jobPostingId?: string,
    @Query('status') status?: CandidateStatus,
  ) {
    const organizationId = req.organizationId ?? req.user?.organizationId;
    const list = await this.candidateService.findAll(
      organizationId,
      jobPostingId,
      status,
    );
    return {
      success: true,
      message: 'Candidates retrieved',
      data: list,
      count: list.length,
    };
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get candidate by ID' })
  @ApiParam({ name: 'id', description: 'Candidate ID' })
  @ApiResponse({ status: 200, description: 'Candidate details' })
  async findOne(@Param('id') id: string) {
    const candidate = await this.candidateService.findOne(id);
    return {
      success: true,
      message: 'Candidate retrieved',
      data: candidate,
    };
  }

  @Put(':id')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Update candidate' })
  @ApiParam({ name: 'id', description: 'Candidate ID' })
  @ApiResponse({ status: 200, description: 'Candidate updated' })
  async update(@Param('id') id: string, @Body() dto: UpdateCandidateDto) {
    const candidate = await this.candidateService.update(id, dto);
    return {
      success: true,
      message: 'Candidate updated',
      data: candidate,
    };
  }

  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Delete candidate (soft delete)' })
  @ApiParam({ name: 'id', description: 'Candidate ID' })
  @ApiResponse({ status: 200, description: 'Candidate deleted' })
  async delete(@Param('id') id: string) {
    const candidate = await this.candidateService.delete(id);
    return {
      success: true,
      message: 'Candidate deleted',
      data: candidate,
    };
  }
}
