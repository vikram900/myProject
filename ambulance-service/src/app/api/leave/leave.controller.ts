import {
  Controller,
  Get,
  Post,
  Patch,
  Body,
  Param,
  Query,
  Req,
  HttpCode,
  HttpStatus,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiParam, ApiHeader } from '@nestjs/swagger';
import { LeaveService } from './leave.service';
import { CreateLeaveRequestDto, ApproveLeaveDto, RejectLeaveDto, SetLeaveBalanceDto } from './dto';
import { LeaveRequestStatus } from 'src/app/schema/leave-request.schema';
import { JwtAuthGuard } from 'src/app/helpers/graurds/auth.gaurd';
import { OrganizationGuard } from 'src/app/helpers/graurds/organization.guard';

@ApiTags('Leave')
@ApiHeader({ name: 'x-access-token', required: true, description: 'JWT (organization role)' })
@Controller('leave')
@UseGuards(JwtAuthGuard, OrganizationGuard)
export class LeaveController {
  constructor(private readonly leaveService: LeaveService) {}

  @Post('request')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Create leave request' })
  @ApiResponse({ status: 201, description: 'Leave request created' })
  async createRequest(@Req() req: any, @Body() dto: CreateLeaveRequestDto) {
    const organizationId = req.organizationId ?? req.user?.organizationId;
    const request = await this.leaveService.createRequest({ ...dto, organizationId });
    return { success: true, message: 'Leave request created', data: request };
  }

  @Get('requests')
  @ApiOperation({ summary: 'Get leave requests (filter by employeeId, status)' })
  @ApiResponse({ status: 200, description: 'Leave requests list' })
  async getRequests(
    @Req() req: any,
    @Query('employeeId') employeeId?: string,
    @Query('status') status?: LeaveRequestStatus,
  ) {
    const organizationId = req.organizationId ?? req.user?.organizationId;
    const list = await this.leaveService.getRequests(organizationId, employeeId, status);
    return { success: true, message: 'Leave requests retrieved', data: list, count: list.length };
  }

  @Get('balance')
  @ApiOperation({ summary: 'Get leave balance for employee/year' })
  @ApiResponse({ status: 200, description: 'Leave balance' })
  async getBalance(
    @Req() req: any,
    @Query('employeeId') employeeId: string,
    @Query('year') year: string,
  ) {
    const organizationId = req.organizationId ?? req.user?.organizationId;
    const y = parseInt(year, 10);
    if (!employeeId || !organizationId || isNaN(y)) {
      return { success: false, message: 'employeeId and year are required', data: null };
    }
    const balance = await this.leaveService.getBalance(employeeId, organizationId, y);
    return { success: true, message: 'Leave balance retrieved', data: balance };
  }

  @Post('balance')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Set/update leave balance totals for year' })
  @ApiResponse({ status: 200, description: 'Leave balance updated' })
  async setBalance(@Req() req: any, @Body() dto: SetLeaveBalanceDto) {
    const organizationId = req.organizationId ?? req.user?.organizationId;
    const balance = await this.leaveService.setBalance(
      dto.employeeId,
      organizationId,
      dto.year,
      {
        sickTotal: dto.sickTotal,
        vacationTotal: dto.vacationTotal,
        personalTotal: dto.personalTotal,
      },
    );
    return { success: true, message: 'Leave balance updated', data: balance };
  }

  @Patch(':id/approve')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Approve leave request (updates balance + marks attendance as LEAVE)' })
  @ApiParam({ name: 'id', description: 'Leave request ID' })
  @ApiResponse({ status: 200, description: 'Leave approved' })
  async approve(@Param('id') id: string, @Body() dto: ApproveLeaveDto) {
    const request = await this.leaveService.approve(id, dto.approvedBy);
    return { success: true, message: 'Leave approved', data: request };
  }

  @Patch(':id/reject')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Reject leave request' })
  @ApiParam({ name: 'id', description: 'Leave request ID' })
  @ApiResponse({ status: 200, description: 'Leave rejected' })
  async reject(@Param('id') id: string, @Body() dto: RejectLeaveDto) {
    const request = await this.leaveService.reject(id, dto.remarks);
    return { success: true, message: 'Leave rejected', data: request };
  }
}
