import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import {
  JobPosting,
  JobPostingDocument,
  JobPostingStatus,
} from 'src/app/schema/job-posting.schema';
import { CreateJobPostingDto, UpdateJobPostingDto } from './dto';

@Injectable()
export class JobPostingService {
  constructor(
    @InjectModel(JobPosting.name)
    private readonly jobPostingModel: Model<JobPostingDocument>,
  ) {}

  async create(dto: CreateJobPostingDto): Promise<JobPosting> {
    const jobPosting = new this.jobPostingModel({
      organizationId: dto.organizationId,
      jobTitle: dto.jobTitle,
      departmentId: dto.departmentId,
      employmentType: dto.employmentType,
      location: dto.location,
      salaryRange: dto.salaryRange,
      applicationDeadline: dto.applicationDeadline
        ? new Date(dto.applicationDeadline)
        : undefined,
      numberOfPositions: dto.numberOfPositions ?? 1,
      jobDescription: dto.jobDescription,
      requirements: dto.requirements,
      status: dto.status ?? JobPostingStatus.OPEN,
    });
    return await jobPosting.save();
  }

  async findAll(
    organizationId: string,
    status?: JobPostingStatus,
  ): Promise<JobPosting[]> {
    const filter: any = { organizationId, isDeleted: false };
    if (status) {
      filter.status = status;
    }
    return await this.jobPostingModel
      .find(filter)
      .sort({ createdAt: -1 })
      .exec();
  }

  async findOne(id: string): Promise<JobPosting> {
    const jobPosting = await this.jobPostingModel
      .findOne({ _id: id, isDeleted: false })
      .exec();
    if (!jobPosting) {
      throw new NotFoundException(`Job posting with ID ${id} not found`);
    }
    return jobPosting;
  }

  async update(id: string, dto: UpdateJobPostingDto): Promise<JobPosting> {
    const updateData: any = { ...dto };
    if (dto.applicationDeadline) {
      updateData.applicationDeadline = new Date(dto.applicationDeadline);
    }

    const jobPosting = await this.jobPostingModel
      .findOneAndUpdate(
        { _id: id, isDeleted: false },
        updateData,
        { new: true },
      )
      .exec();

    if (!jobPosting) {
      throw new NotFoundException(`Job posting with ID ${id} not found`);
    }
    return jobPosting;
  }

  async delete(id: string): Promise<JobPosting> {
    const jobPosting = await this.jobPostingModel
      .findOneAndUpdate(
        { _id: id, isDeleted: false },
        { isDeleted: true },
        { new: true },
      )
      .exec();

    if (!jobPosting) {
      throw new NotFoundException(`Job posting with ID ${id} not found`);
    }
    return jobPosting;
  }
}
