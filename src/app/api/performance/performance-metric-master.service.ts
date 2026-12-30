import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import {
  PerformanceMetricMaster,
  PerformanceMetricMasterDocument,
} from 'src/app/schema/performance-metric-master.schema';
import {
  CreatePerformanceMetricMasterDto,
  UpdatePerformanceMetricMasterDto,
} from './dto';

const generateId = () => new Types.ObjectId().toString();

@Injectable()
export class PerformanceMetricMasterService {
  constructor(
    @InjectModel(PerformanceMetricMaster.name)
    private readonly metricMasterModel: Model<PerformanceMetricMasterDocument>,
  ) {}

  async findAll(organizationId?: string): Promise<PerformanceMetricMasterDocument[]> {
    const filter: any = { isDeleted: false };
    if (organizationId !== undefined && organizationId !== '') {
      filter.$or = [{ organizationId }, { organizationId: { $in: [null, ''] } }];
    } else {
      filter.organizationId = { $in: [null, undefined, ''] };
    }
    return this.metricMasterModel.find(filter).sort({ displayOrder: 1, name: 1 }).exec();
  }

  async findActive(organizationId?: string): Promise<PerformanceMetricMasterDocument[]> {
    const filter: any = { isDeleted: false, isActive: true };
    if (organizationId !== undefined && organizationId !== '') {
      filter.$or = [{ organizationId }, { organizationId: { $in: [null, ''] } }];
    } else {
      filter.organizationId = { $in: [null, undefined, ''] };
    }
    return this.metricMasterModel.find(filter).sort({ displayOrder: 1, name: 1 }).exec();
  }

  async findOne(metricId: string): Promise<PerformanceMetricMasterDocument> {
    const metric = await this.metricMasterModel
      .findOne({ metricId, isDeleted: false })
      .exec();
    if (!metric) {
      throw new NotFoundException(`Performance metric with ID ${metricId} not found`);
    }
    return metric;
  }

  async create(dto: CreatePerformanceMetricMasterDto): Promise<PerformanceMetricMasterDocument> {
    const metric = new this.metricMasterModel({
      metricId: generateId(),
      organizationId: dto.organizationId,
      name: dto.name,
      description: dto.description,
      displayOrder: dto.displayOrder ?? 0,
      isActive: dto.isActive ?? true,
    });
    return await metric.save();
  }

  async update(metricId: string, dto: UpdatePerformanceMetricMasterDto): Promise<PerformanceMetricMasterDocument> {
    const metric = await this.findOne(metricId);
    Object.assign(metric, dto);
    return await metric.save();
  }

  async delete(metricId: string): Promise<void> {
    const metric = await this.metricMasterModel.findOneAndUpdate(
      { metricId, isDeleted: false },
      { isDeleted: true },
      { new: true },
    ).exec();
    if (!metric) {
      throw new NotFoundException(`Performance metric with ID ${metricId} not found`);
    }
  }
}
