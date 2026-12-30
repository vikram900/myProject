import {
  BadRequestException,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Query,
} from '@nestjs/common';
import { ApiOperation, ApiQuery, ApiResponse, ApiTags } from '@nestjs/swagger';
import { EmployeeService } from './employee.service';

/**
 * Dashboard without JWT/Organization guards (temporary for local/testing).
 * Pass organizationId as query. Re-merge into EmployeeController with guards when locking down.
 */
@ApiTags('Employees')
@Controller('employees')
export class EmployeeDashboardController {
  constructor(private readonly employeeService: EmployeeService) {}

  @Get('dashboard/stats')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Organization dashboard: employee counts (total, active, inactive)',
    description: 'No auth — requires organizationId query param.',
  })
  @ApiQuery({
    name: 'organizationId',
    required: true,
    description: 'Organization ID (normally from JWT)',
  })
  @ApiResponse({ status: 200, description: 'Employee counts for the organization' })
  async dashboardStats(@Query('organizationId') organizationId?: string) {
    const id = organizationId?.trim();
    if (!id) {
      throw new BadRequestException('organizationId query parameter is required');
    }
    const data = await this.employeeService.getDashboardStats(id);
    return {
      success: true,
      message: 'Dashboard stats retrieved successfully',
      data,
    };
  }
}
