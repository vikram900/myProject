import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { BookingDetails, BookingStatus } from 'src/app/schema';

export type PeriodType = 'daily' | 'weekly' | 'monthly';

interface DateRange {
  startDate: Date;
  endDate: Date;
}

interface Contribution {
  service: string;
  revenue: number;
  count: number;
  percentage: number;
}

interface ChartData {
  labels: string[];
  values: number[];
  percentages: number[];
}

interface RevenueContributionResponse {
  status: boolean;
  data: {
    period: string;
    date: string;
    totalRevenue: number;
    contributions: Contribution[];
    chartData: ChartData;
  };
  pageSize: number;
  total: number;
  message: string | null;
}

@Injectable()
export class AmbulanceFinancialDashboardService {
  constructor(
    @InjectModel(BookingDetails.name)
    private readonly bookingModel: Model<BookingDetails>,
  ) {}

  /**
   * Calculate date range based on period and reference date
   */
  private calculateDateRange(period: PeriodType, date: string): DateRange {
    const referenceDate = new Date(date);
    let startDate: Date;
    let endDate: Date;

    switch (period) {
      case 'daily':
        startDate = new Date(referenceDate);
        startDate.setHours(0, 0, 0, 0);
        endDate = new Date(referenceDate);
        endDate.setHours(23, 59, 59, 999);
        break;

      case 'weekly':
        // Get the start of the week (Monday)
        const dayOfWeek = referenceDate.getDay();
        const diff = referenceDate.getDate() - dayOfWeek + (dayOfWeek === 0 ? -6 : 1);
        startDate = new Date(referenceDate);
        startDate.setDate(diff);
        startDate.setHours(0, 0, 0, 0);
        endDate = new Date(startDate);
        endDate.setDate(startDate.getDate() + 6);
        endDate.setHours(23, 59, 59, 999);
        break;

      case 'monthly':
        startDate = new Date(referenceDate.getFullYear(), referenceDate.getMonth(), 1);
        startDate.setHours(0, 0, 0, 0);
        endDate = new Date(referenceDate.getFullYear(), referenceDate.getMonth() + 1, 0);
        endDate.setHours(23, 59, 59, 999);
        break;

      default:
        throw new Error(`Invalid period: ${period}`);
    }

    return { startDate, endDate };
  }

  /**
   * Get revenue contribution for ambulance bookings
   */
  async getRevenueContribution(
    period: PeriodType = 'weekly',
    date: string = new Date().toISOString().split('T')[0],
  ): Promise<RevenueContributionResponse> {
    try {
      const { startDate, endDate } = this.calculateDateRange(period, date);

      // Query completed bookings within the date range
      const bookings = await this.bookingModel
        .find({
          status: BookingStatus.COMPLETED,
          createdAt: {
            $gte: startDate,
            $lte: endDate,
          },
        })
        .exec();

      // Calculate total revenue
      const totalRevenue = bookings.reduce((sum, booking) => {
        return sum + (booking.totalPrice || 0);
      }, 0);

      // Group by service (for ambulance, it's just "ambulance")
      const contributions: Contribution[] = [
        {
          service: 'ambulance',
          revenue: totalRevenue,
          count: bookings.length,
          percentage: totalRevenue > 0 ? parseFloat((100).toFixed(2)) : 0,
        },
      ];

      // Prepare chart data
      const chartData: ChartData = {
        labels: ['Ambulance'],
        values: [totalRevenue],
        percentages: [totalRevenue > 0 ? parseFloat((100).toFixed(2)) : 0],
      };

      return {
        status: true,
        data: {
          period,
          date,
          totalRevenue,
          contributions,
          chartData,
        },
        pageSize: 25,
        total: 1,
        message: null,
      };
    } catch (error) {
      throw new Error(`Failed to get revenue contribution: ${error.message}`);
    }
  }
}

