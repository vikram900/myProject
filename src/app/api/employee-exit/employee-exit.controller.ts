import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { ApiHeader, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from 'src/app/helpers/graurds/auth.gaurd';
import { OrganizationGuard } from 'src/app/helpers/graurds/organization.guard';
import { ExitStatus, ExitType } from 'src/app/schema/employee-exit.schema';
import { CreateEmployeeExitDto } from 'src/app/api/employee-exit/dto/create-employee-exit.dto';
import { TransitionEmployeeExitDto } from 'src/app/api/employee-exit/dto/transition-employee-exit.dto';
import { EmployeeExitService } from 'src/app/api/employee-exit/employee-exit.service';

@ApiTags('Employee Exit')
@ApiHeader({ name: 'x-access-token', required: true, description: 'JWT (organization role)' })
@Controller('employee-exits')
@UseGuards(JwtAuthGuard, OrganizationGuard)
export class EmployeeExitController {
  constructor(private readonly employeeExitService: EmployeeExitService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Initiate employee exit (resignation/termination/absconding)' })
  @ApiResponse({ status: 201, description: 'Exit case created' })
  async create(@Req() req: any, @Body() dto: CreateEmployeeExitDto) {
    const organizationId = req.organizationId ?? req.user?.organizationId;
    // Resignation: employee who is resigning. Termination/Absconding: ID from frontend (e.g. HR), not from token.
    const initiatedBy =
      dto.exitType === ExitType.RESIGNATION ? dto.employeeId : (dto.initiatedBy ?? undefined);
    const data = await this.employeeExitService.create(organizationId, initiatedBy, dto);
    return { success: true, message: 'Exit case initiated', data };
  }

  @Patch(':exitId/transition')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Move exit workflow to next status with rule validation' })
  @ApiResponse({ status: 200, description: 'Exit status updated' })
  async transition(
    @Req() req: any,
    @Param('exitId') exitId: string,
    @Body() dto: TransitionEmployeeExitDto,
  ) {
    const organizationId = req.organizationId ?? req.user?.organizationId;
    const changedBy = req.user?.userId;
    const data = await this.employeeExitService.transition(organizationId, exitId, changedBy, dto);
    return { success: true, message: 'Exit workflow updated', data };
  }

  @Get()
  @ApiOperation({ summary: 'Get organization exit cases' })
  @ApiResponse({ status: 200, description: 'Exit list' })
  async findAll(
    @Req() req: any,
    @Query('employeeId') employeeId?: string,
    @Query('status') status?: ExitStatus,
    @Query('exitType') exitType?: ExitType,
  ) {
    const organizationId = req.organizationId ?? req.user?.organizationId;
    const data = await this.employeeExitService.findAll(organizationId, {
      employeeId,
      status,
      exitType,
    });
    return { success: true, message: 'Exit cases retrieved', data, count: data.length };
  }

  @Get(':exitId')
  @ApiOperation({ summary: 'Get one exit case by exitId' })
  @ApiResponse({ status: 200, description: 'Exit case detail' })
  async findOne(@Req() req: any, @Param('exitId') exitId: string) {
    const organizationId = req.organizationId ?? req.user?.organizationId;
    const data = await this.employeeExitService.findOne(organizationId, exitId);
    return { success: true, message: 'Exit case retrieved', data };
  }
}
