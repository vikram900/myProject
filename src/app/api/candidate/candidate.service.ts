import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import {
  Candidate,
  CandidateDocument,
  CandidateStatus,
} from 'src/app/schema/candidate.schema';
import { CreateCandidateDto, UpdateCandidateDto } from './dto';

@Injectable()
export class CandidateService {
  constructor(
    @InjectModel(Candidate.name)
    private readonly candidateModel: Model<CandidateDocument>,
  ) {}

  async create(dto: CreateCandidateDto): Promise<Candidate> {
    const candidate = new this.candidateModel({
      organizationId: dto.organizationId,
      jobPostingId: dto.jobPostingId,
      fullName: dto.fullName,
      email: dto.email,
      phone: dto.phone,
      appliedDate: dto.appliedDate
        ? new Date(dto.appliedDate)
        : new Date(),
      experienceYears: dto.experienceYears,
      resumeUrl: dto.resumeUrl,
      coverLetter: dto.coverLetter,
      status: dto.status ?? CandidateStatus.NEW,
    });
    return await candidate.save();
  }

  async findAll(
    organizationId: string,
    jobPostingId?: string,
    status?: CandidateStatus,
  ): Promise<Candidate[]> {
    const filter: any = { organizationId, isDeleted: false };
    if (jobPostingId) filter.jobPostingId = jobPostingId;
    if (status) filter.status = status;
    return await this.candidateModel
      .find(filter)
      .sort({ appliedDate: -1 })
      .exec();
  }

  async findOne(id: string): Promise<Candidate> {
    const candidate = await this.candidateModel
      .findOne({ _id: id, isDeleted: false })
      .exec();
    if (!candidate) {
      throw new NotFoundException(`Candidate with ID ${id} not found`);
    }
    return candidate;
  }

  async update(id: string, dto: UpdateCandidateDto): Promise<Candidate> {
    const updateData: any = { ...dto };
    if (dto.appliedDate) {
      updateData.appliedDate = new Date(dto.appliedDate);
    }

    const candidate = await this.candidateModel
      .findOneAndUpdate(
        { _id: id, isDeleted: false },
        updateData,
        { new: true },
      )
      .exec();

    if (!candidate) {
      throw new NotFoundException(`Candidate with ID ${id} not found`);
    }
    return candidate;
  }

  async delete(id: string): Promise<Candidate> {
    const candidate = await this.candidateModel
      .findOneAndUpdate(
        { _id: id, isDeleted: false },
        { isDeleted: true },
        { new: true },
      )
      .exec();

    if (!candidate) {
      throw new NotFoundException(`Candidate with ID ${id} not found`);
    }
    return candidate;
  }
}
