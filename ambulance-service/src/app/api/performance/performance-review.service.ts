import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import {
  EmployeePerformanceReview,
  EmployeePerformanceReviewDocument,
  ReviewStatus,
} from 'src/app/schema/employee-performance-review.schema';
import { Employee, EmployeeDocument } from 'src/app/schema/employee.schema';
import {
  PerformanceMetricMaster,
  PerformanceMetricMasterDocument,
} from 'src/app/schema/performance-metric-master.schema';
import {
  CreatePerformanceReviewDto,
  UpdatePerformanceReviewDto,
  PerformanceReviewQueryDto,
} from './dto';

export interface PerformanceSummary {
  avgRating: number;
  avgRatingOutOf: number;
  avgRatingChangeFromLastQuarter?: number;
  completedReviewsThisQuarter: number;
  pendingReviewsScheduled: number;
  topPerformersCount: number;
  topPerformersThreshold: number;
}

export interface PerformanceMetricItem {
  metricId: string;
  name: string;
  value: number;
}

export interface PerformanceMetricsResponse {
  metrics: PerformanceMetricItem[];
  patientSatisfaction?: number;
  taskCompletionRate?: number;
  teamCollaboration?: number;
  professionalDevelopment?: number;
}

@Injectable()
export class PerformanceReviewService {
  constructor(
    @InjectModel(EmployeePerformanceReview.name)
    private readonly reviewModel: Model<EmployeePerformanceReviewDocument>,
    @InjectModel(Employee.name)
    private readonly employeeModel: Model<EmployeeDocument>,
    @InjectModel(PerformanceMetricMaster.name)
    private readonly metricMasterModel: Model<PerformanceMetricMasterDocument>,
  ) {}

  private getBaseFilter(organizationId?: string) {
    const filter: any = { isDeleted: false };
    if (organizationId) filter.organizationId = organizationId;
    return filter;
  }

  async getPerformanceSummary(organizationId?: string): Promise<PerformanceSummary> {
    const filter = this.getBaseFilter(organizationId);

    const [completedReviews, pendingReviews, ratingAgg, lastQuarterAvg] = await Promise.all([
      this.reviewModel.countDocuments({ ...filter, status: ReviewStatus.COMPLETED }).exec(),
      this.reviewModel.countDocuments({ ...filter, status: ReviewStatus.SCHEDULED }).exec(),
      this.reviewModel
        .aggregate<{ avgRating: number; count: number }>([
          { $match: { ...filter, status: ReviewStatus.COMPLETED, rating: { $exists: true, $ne: null } } },
          { $group: { _id: null, avgRating: { $avg: '$rating' }, count: { $sum: 1 } } },
        ])
        .exec(),
      this.getLastQuarterAverageRating(organizationId),
    ]);

    const avgRating = ratingAgg[0]?.avgRating ?? 0;
    const topPerformersThreshold = 4.5;
    const topPerformersCount = await this.reviewModel.countDocuments({
      ...filter,
      status: ReviewStatus.COMPLETED,
      rating: { $gte: topPerformersThreshold },
    }).exec();

    const avgRatingChangeFromLastQuarter =
      lastQuarterAvg != null ? Math.round((avgRating - lastQuarterAvg) * 10) / 10 : undefined;

    return {
      avgRating: Math.round(avgRating * 10) / 10,
      avgRatingOutOf: 5,
      avgRatingChangeFromLastQuarter,
      completedReviewsThisQuarter: completedReviews,
      pendingReviewsScheduled: pendingReviews,
      topPerformersCount,
      topPerformersThreshold,
    };
  }

  private async getLastQuarterAverageRating(organizationId?: string): Promise<number | null> {
    const now = new Date();
    const currentQuarter = Math.floor(now.getMonth() / 3) + 1;
    const lastQuarter = currentQuarter === 1 ? 4 : currentQuarter - 1;
    const year = currentQuarter === 1 ? now.getFullYear() - 1 : now.getFullYear();
    const period = `Q${lastQuarter} ${year}`;

    const filter = this.getBaseFilter(organizationId);
    const result = await this.reviewModel
      .aggregate<{ avgRating: number }>([
        { $match: { ...filter, reviewPeriod: period, status: ReviewStatus.COMPLETED, rating: { $exists: true } } },
        { $group: { _id: null, avgRating: { $avg: '$rating' } } },
      ])
      .exec();

    return result[0]?.avgRating ?? null;
  }

  async getPerformanceMetrics(organizationId?: string, employeeId?: string): Promise<PerformanceMetricsResponse> {
    const filter = this.getBaseFilter(organizationId);
    if (employeeId) filter.employeeId = employeeId;
    filter.status = ReviewStatus.COMPLETED;

    const metricMasterFilter: any = { isDeleted: false, isActive: true };
    if (organizationId) {
      metricMasterFilter.$or = [{ organizationId }, { organizationId: { $in: [null, ''] } }];
    } else {
      metricMasterFilter.organizationId = { $in: [null, undefined, ''] };
    }
    const masterMetrics = await this.metricMasterModel
      .find(metricMasterFilter)
      .sort({ displayOrder: 1, name: 1 })
      .lean()
      .exec();

    const round = (v: number | undefined) => (v != null && !Number.isNaN(v) ? Math.round(v) : 0);

    if (masterMetrics.length > 0) {
      const agg = await this.reviewModel
        .aggregate<{ _id: string; avgValue: number }>([
          { $match: filter },
          { $unwind: '$metricScores' },
          { $match: { 'metricScores.metricId': { $in: masterMetrics.map((m) => m.metricId) } } },
          {
            $group: {
              _id: '$metricScores.metricId',
              avgValue: { $avg: '$metricScores.value' },
            },
          },
        ])
        .exec();

      const avgByMetricId = new Map(agg.map((a) => [a._id, round(a.avgValue)]));
      const metrics: PerformanceMetricItem[] = masterMetrics.map((m) => ({
        metricId: m.metricId,
        name: m.name,
        value: avgByMetricId.get(m.metricId) ?? 0,
      }));

      return { metrics };
    }

    const legacyAgg = await this.reviewModel
      .aggregate<{
        patientSatisfaction: number;
        taskCompletionRate: number;
        teamCollaboration: number;
        professionalDevelopment: number;
      }>([
        { $match: filter },
        {
          $group: {
            _id: null,
            patientSatisfaction: { $avg: '$patientSatisfaction' },
            taskCompletionRate: { $avg: '$taskCompletionRate' },
            teamCollaboration: { $avg: '$teamCollaboration' },
            professionalDevelopment: { $avg: '$professionalDevelopment' },
          },
        },
      ])
      .exec();

    const row = legacyAgg[0];
    return {
      metrics: [],
      patientSatisfaction: round(row?.patientSatisfaction),
      taskCompletionRate: round(row?.taskCompletionRate),
      teamCollaboration: round(row?.teamCollaboration),
      professionalDevelopment: round(row?.professionalDevelopment),
    };
  }

  async getReviews(query: PerformanceReviewQueryDto) {
    const filter: any = { isDeleted: false };
    if (query.organizationId) filter.organizationId = query.organizationId;
    if (query.employeeId) filter.employeeId = query.employeeId;
    if (query.status) filter.status = query.status;
    if (query.reviewPeriod) filter.reviewPeriod = query.reviewPeriod;

    const reviews = await this.reviewModel
      .find(filter)
      .sort({ reviewDate: -1 })
      .lean()
      .exec();

    const employeeIds = [...new Set(reviews.map((r) => r.employeeId))];
    const employees = await this.employeeModel
      .find({ employeeId: { $in: employeeIds }, isDeleted: false })
      .select('employeeId firstName lastName')
      .lean()
      .exec();

    const empMap = new Map(employees.map((e) => [e.employeeId, `${e.firstName} ${e.lastName}`]));

    return reviews.map((r) => ({
      ...r,
      employeeName: empMap.get(r.employeeId) ?? r.employeeId,
    }));
  }

  async create(dto: CreatePerformanceReviewDto): Promise<EmployeePerformanceReviewDocument> {
    const review = new this.reviewModel({
      ...dto,
      goals: dto.goals ?? [],
      reviewDate: new Date(dto.reviewDate),
      status: dto.status ?? ReviewStatus.SCHEDULED,
      metricScores: dto.metricScores ?? [],
    });
    return await review.save();
  }

  async findOne(reviewId: string): Promise<EmployeePerformanceReviewDocument> {
    const review = await this.reviewModel.findOne({ _id: reviewId, isDeleted: false }).exec();
    if (!review) {
      throw new NotFoundException(`Performance review with ID ${reviewId} not found`);
    }
    return review;
  }

  async update(reviewId: string, dto: UpdatePerformanceReviewDto): Promise<EmployeePerformanceReviewDocument> {
    const review = await this.findOne(reviewId);
    const updateData: any = { ...dto };
    if (dto.reviewDate) updateData.reviewDate = new Date(dto.reviewDate);
    if (dto.metricScores !== undefined) updateData.metricScores = dto.metricScores;
    Object.assign(review, updateData);
    return await review.save();
  }

  async delete(reviewId: string): Promise<void> {
    const review = await this.reviewModel.findOneAndUpdate(
      { _id: reviewId, isDeleted: false },
      { isDeleted: true },
      { new: true },
    ).exec();
    if (!review) {
      throw new NotFoundException(`Performance review with ID ${reviewId} not found`);
    }
  }
}
