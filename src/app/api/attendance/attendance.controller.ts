import {
  Controller,
  Get,
  Post,
  Body,
  Query,
  Req,
  HttpCode,
  HttpStatus,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiHeader } from '@nestjs/swagger';
import { AttendanceService } from './attendance.service';
import { CheckInDto, CheckOutDto, ImportAttendanceDto } from './dto';
import { AttendanceStatus } from 'src/app/schema/attendance.schema';
import { JwtAuthGuard } from 'src/app/helpers/graurds/auth.gaurd';
import { OrganizationGuard } from 'src/app/helpers/graurds/organization.guard';

@ApiTags('Attendance')
@ApiHeader({ name: 'x-access-token', required: true, description: 'JWT (organization role)' })
@Controller('attendance')
@UseGuards(JwtAuthGuard, OrganizationGuard)
export class AttendanceController {
  constructor(private readonly attendanceService: AttendanceService) {}

  @Post('check-in')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Check-in for the day' })
  @ApiResponse({ status: 201, description: 'Check-in recorded' })
  async checkIn(@Req() req: any, @Body() dto: CheckInDto) {
    const organizationId = req.organizationId ?? req.user?.organizationId;
    const attendance = await this.attendanceService.checkIn({ ...dto, organizationId });
    return { success: true, message: 'Check-in recorded', data: attendance };
  }

  @Post('check-out')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Check-out for the day' })
  @ApiResponse({ status: 200, description: 'Check-out recorded' })
  async checkOut(@Req() req: any, @Body() dto: CheckOutDto) {
    const organizationId = req.organizationId ?? req.user?.organizationId;
    const attendance = await this.attendanceService.checkOut({ ...dto, organizationId });
    return { success: true, message: 'Check-out recorded', data: attendance };
  }

  @Get()
  @ApiOperation({ summary: 'Get attendance list (filter by date, department, status)' })
  @ApiResponse({ status: 200, description: 'Attendance list' })
  async findAll(
    @Req() req: any,
    @Query('date') date?: string,
    @Query('departmentId') departmentId?: string,
    @Query('status') status?: AttendanceStatus,
    @Query('employeeId') employeeId?: string,
  ) {
    const organizationId = req.organizationId ?? req.user?.organizationId;
    const list = await this.attendanceService.findAll({
      organizationId,
      date,
      departmentId,
      status,
      employeeId,
    });
    return { success: true, message: 'Attendance retrieved', data: list, count: list.length };
  }

  @Post('import')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Bulk import attendance records' })
  @ApiResponse({ status: 201, description: 'Records imported' })
  async import(@Req() req: any, @Body() dto: ImportAttendanceDto) {
    const organizationId = req.organizationId ?? req.user?.organizationId;
    const records = await this.attendanceService.import({ ...dto, organizationId });
    return { success: true, message: 'Attendance imported', data: records, count: records.length };
  }

  @Get('export')
  @ApiOperation({ summary: 'Export attendance (filter by date, status)' })
  @ApiResponse({ status: 200, description: 'Attendance export' })
  async export(
    @Req() req: any,
    @Query('date') date?: string,
    @Query('status') status?: AttendanceStatus,
  ) {
    const organizationId = req.organizationId ?? req.user?.organizationId;
    const list = await this.attendanceService.export({ organizationId, date, status });
    return { success: true, message: 'Attendance export', data: list, count: list.length };
  }
}
