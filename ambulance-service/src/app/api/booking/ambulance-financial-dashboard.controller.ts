import { Controller, Get, Query, HttpCode, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiQuery } from '@nestjs/swagger';
import { AmbulanceFinancialDashboardService, PeriodType } from './ambulance-financial-dashboard.service';

@ApiTags('Ambulance Financial Dashboard')
@Controller('ambulance/financial')
export class AmbulanceFinancialDashboardController {
  constructor(
    private readonly financialDashboardService: AmbulanceFinancialDashboardService,
  ) {}

  @Get('revenue-contribution')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Get revenue contribution for ambulance bookings' })
  @ApiQuery({
    name: 'period',
    required: false,
    enum: ['daily', 'weekly', 'monthly'],
    description: 'Time period for revenue calculation',
    example: 'weekly',
  })
  @ApiQuery({
    name: 'date',
    required: false,
    type: String,
    description: 'Reference date (YYYY-MM-DD)',
    example: '2025-12-15',
  })
  @ApiResponse({
    status: 200,
    description: 'Revenue contribution data retrieved successfully',
  })
  async getRevenueContribution(
    @Query('period') period?: PeriodType,
    @Query('date') date?: string,
  ) {
    return await this.financialDashboardService.getRevenueContribution(
      period || 'weekly',
      date || new Date().toISOString().split('T')[0],
    );
  }
}

