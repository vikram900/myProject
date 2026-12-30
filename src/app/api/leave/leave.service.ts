import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { LeaveRequest, LeaveRequestDocument, LeaveRequestStatus, LeaveType } from 'src/app/schema/leave-request.schema';
import { LeaveBalance, LeaveBalanceDocument } from 'src/app/schema/leave-balance.schema';
import { AttendanceService } from '../attendance/attendance.service';
import { CreateLeaveRequestDto } from './dto';

@Injectable()
export class LeaveService {
  constructor(
    @InjectModel(LeaveRequest.name)
    private readonly leaveRequestModel: Model<LeaveRequestDocument>,
    @InjectModel(LeaveBalance.name)
    private readonly leaveBalanceModel: Model<LeaveBalanceDocument>,
    private readonly attendanceService: AttendanceService,
  ) {}

  async createRequest(dto: CreateLeaveRequestDto): Promise<LeaveRequest> {
    const request = new this.leaveRequestModel({
      employeeId: dto.employeeId,
      organizationId: dto.organizationId,
      leaveType: dto.leaveType,
      startDate: new Date(dto.startDate),
      endDate: new Date(dto.endDate),
      days: dto.days,
      reason: dto.reason,
      status: LeaveRequestStatus.PENDING,
    });
    return await request.save();
  }

  async getRequests(organizationId: string, employeeId?: string, status?: LeaveRequestStatus): Promise<LeaveRequest[]> {
    const filter: any = { organizationId, isDeleted: false };
    if (employeeId) filter.employeeId = employeeId;
    if (status) filter.status = status;
    return await this.leaveRequestModel.find(filter).sort({ createdAt: -1 }).exec();
  }

  async getBalance(employeeId: string, organizationId: string, year: number): Promise<LeaveBalance | null> {
    return await this.leaveBalanceModel.findOne({
      employeeId,
      organizationId,
      year,
      isDeleted: false,
    }).exec();
  }

  async getOrCreateBalance(employeeId: string, organizationId: string, year: number): Promise<LeaveBalance> {
    let balance = await this.leaveBalanceModel.findOne({
      employeeId,
      organizationId,
      year,
      isDeleted: false,
    }).exec();

    if (!balance) {
      balance = new this.leaveBalanceModel({
        employeeId,
        organizationId,
        year,
        sick: { used: 0, total: 10 },
        vacation: { used: 0, total: 20 },
        personal: { used: 0, total: 5 },
      });
      await balance.save();
    }
    return balance;
  }

  async approve(id: string, approvedBy?: string): Promise<LeaveRequest> {
    const request = await this.leaveRequestModel.findOne({ _id: id, isDeleted: false }).exec();
    if (!request) {
      throw new NotFoundException(`Leave request with ID ${id} not found`);
    }
    if (request.status !== LeaveRequestStatus.PENDING) {
      throw new BadRequestException('Leave request is not in PENDING status');
    }

    const year = new Date(request.startDate).getFullYear();
    const balance = await this.getOrCreateBalance(request.employeeId, request.organizationId, year);

    const leaveTypeKey = request.leaveType.toLowerCase() as 'sick' | 'vacation' | 'personal';
    const used = (balance[leaveTypeKey]?.used ?? 0) + request.days;
    const total = balance[leaveTypeKey]?.total ?? 0;
    if (used > total) {
      throw new BadRequestException(`Insufficient ${request.leaveType} leave balance. Used would be ${used}, total ${total}.`);
    }

    balance[leaveTypeKey] = { ...balance[leaveTypeKey], used };
    await balance.save();

    request.status = LeaveRequestStatus.APPROVED;
    request.approvedBy = approvedBy;
    await request.save();

    const start = new Date(request.startDate);
    const end = new Date(request.endDate);
    for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
      const day = new Date(d);
      await this.attendanceService.markAttendanceAsLeave(request.employeeId, request.organizationId, day);
    }

    return request;
  }

  async reject(id: string, remarks?: string): Promise<LeaveRequest> {
    const request = await this.leaveRequestModel.findOne({ _id: id, isDeleted: false }).exec();
    if (!request) {
      throw new NotFoundException(`Leave request with ID ${id} not found`);
    }
    if (request.status !== LeaveRequestStatus.PENDING) {
      throw new BadRequestException('Leave request is not in PENDING status');
    }

    request.status = LeaveRequestStatus.REJECTED;
    request.rejectedAt = new Date();
    request.remarks = remarks;
    await request.save();
    return request;
  }

  async setBalance(
    employeeId: string,
    organizationId: string,
    year: number,
    updates: { sickTotal?: number; vacationTotal?: number; personalTotal?: number },
  ): Promise<LeaveBalance> {
    const balance = await this.getOrCreateBalance(employeeId, organizationId, year);
    if (updates.sickTotal !== undefined) balance.sick = { ...balance.sick, total: updates.sickTotal };
    if (updates.vacationTotal !== undefined) balance.vacation = { ...balance.vacation, total: updates.vacationTotal };
    if (updates.personalTotal !== undefined) balance.personal = { ...balance.personal, total: updates.personalTotal };
    await balance.save();
    return balance;
  }
}
