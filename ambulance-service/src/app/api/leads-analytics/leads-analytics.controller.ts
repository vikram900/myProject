import { Controller, Get, HttpCode, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { LeadsAnalyticsService } from './leads-analytics.service';

@ApiTags('Leads Analytics')
@Controller('leads-analytics')
export class LeadsAnalyticsController {
  constructor(private readonly leadsAnalyticsService: LeadsAnalyticsService) {}

  @Get()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Get leads analytics for labs, dental, therapy, and consultation' })
  @ApiResponse({ 
    status: 200, 
    description: 'Returns analytics data for all lead types',
    schema: {
      type: 'object',
      properties: {
        Leads_analytics: {
          type: 'object',
          properties: {
            labs: {
              type: 'object',
              properties: {
                bookings: { type: 'number' },
                cancelled: { type: 'number' },
                scheduled: { type: 'number' },
                no_show: { type: 'number' }
              }
            },
            dental: {
              type: 'object',
              properties: {
                bookings: { type: 'number' },
                cancelled: { type: 'number' },
                scheduled: { type: 'number' },
                no_show: { type: 'number' }
              }
            },
            therapy: {
              type: 'object',
              properties: {
                bookings: { type: 'number' },
                cancelled: { type: 'number' },
                scheduled: { type: 'number' },
                no_show: { type: 'number' }
              }
            },
            consultation: {
              type: 'object',
              properties: {
                bookings: { type: 'number' },
                cancelled: { type: 'number' },
                scheduled: { type: 'number' },
                no_show: { type: 'number' }
              }
            }
          }
        }
      }
    }
  })
  async getLeadsAnalytics() {
    try {
      return await this.leadsAnalyticsService.getLeadsAnalytics();
    } catch (error) {
      throw error;
    }
  }
}

