import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Order, OrderStatus, OrderCategory } from 'src/app/schema';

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
export class DeliveryOrdersFinancialDashboardService {
  constructor(
    @InjectModel('Order')
    private readonly orderModel: Model<Order>,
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
   * Get revenue contribution for delivery orders grouped by category
   */
  async getRevenueContribution(
    period: PeriodType = 'weekly',
    date: string = new Date().toISOString().split('T')[0],
  ): Promise<RevenueContributionResponse> {
    try {
      const { startDate, endDate } = this.calculateDateRange(period, date);

      // Query completed orders within the date range
      const orders = await this.orderModel
        .find({
          status: OrderStatus.COMPLETED,
          order_date: {
            $gte: startDate,
            $lte: endDate,
          },
        })
        .exec();

      // Calculate total revenue
      const totalRevenue = orders.reduce((sum, order) => {
        return sum + (order.price || 0);
      }, 0);

      // Group by order category
      const categoryMap = new Map<string, { revenue: number; count: number }>();

      orders.forEach((order) => {
        const category = order.order_category || 'Other';
        const revenue = order.price || 0;

        if (categoryMap.has(category)) {
          const existing = categoryMap.get(category);
          existing.revenue += revenue;
          existing.count += 1;
        } else {
          categoryMap.set(category, { revenue, count: 1 });
        }
      });

      // Convert to contributions array
      const contributions: Contribution[] = Array.from(categoryMap.entries()).map(
        ([service, data]) => ({
          service: service.toLowerCase().replace(/\s+/g, '-'),
          revenue: data.revenue,
          count: data.count,
          percentage: totalRevenue > 0 ? parseFloat(((data.revenue / totalRevenue) * 100).toFixed(2)) : 0,
        }),
      );

      // Sort by revenue descending
      contributions.sort((a, b) => b.revenue - a.revenue);

      // Prepare chart data
      const chartData: ChartData = {
        labels: contributions.map((c) =>
          c.service
            .split('-')
            .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
            .join(' '),
        ),
        values: contributions.map((c) => c.revenue),
        percentages: contributions.map((c) => parseFloat(c.percentage.toFixed(2))),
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
        message: 'Revenue contribution fetched successfully',
      };
    } catch (error) {
      throw new Error(`Failed to get revenue contribution: ${error.message}`);
    }
  }
}

