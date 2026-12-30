import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Attendance, AttendanceDocument, AttendanceStatus } from 'src/app/schema/attendance.schema';
import { EmployeeEmploymentDetails, EmployeeEmploymentDetailsDocument } from 'src/app/schema/employee-employment-details.schema';
import { CheckInDto, CheckOutDto, ImportAttendanceDto } from './dto';

@Injectable()
export class AttendanceService {
  constructor(
    @InjectModel(Attendance.name)
    private readonly attendanceModel: Model<AttendanceDocument>,
    @InjectModel(EmployeeEmploymentDetails.name)
    private readonly employmentDetailsModel: Model<EmployeeEmploymentDetailsDocument>,
  ) {}

  async checkIn(dto: CheckInDto): Promise<Attendance> {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const existing = await this.attendanceModel.findOne({
      employeeId: dto.employeeId,
      organizationId: dto.organizationId,
      date: today,
      isDeleted: false,
    }).exec();

    if (existing) {
      throw new BadRequestException('Check-in already recorded for today. Use check-out to update.');
    }

    const checkInTime = dto.checkIn || this.getCurrentTimeString();
    const attendance = new this.attendanceModel({
      employeeId: dto.employeeId,
      organizationId: dto.organizationId,
      date: today,
      checkIn: checkInTime,
      status: AttendanceStatus.PRESENT,
    });
    return await attendance.save();
  }

  async checkOut(dto: CheckOutDto): Promise<Attendance> {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const attendance = await this.attendanceModel.findOne({
      employeeId: dto.employeeId,
      organizationId: dto.organizationId,
      date: today,
      isDeleted: false,
    }).exec();

    if (!attendance) {
      throw new NotFoundException('No check-in found for today. Please check-in first.');
    }

    const checkOutTime = dto.checkOut || this.getCurrentTimeString();
    attendance.checkOut = checkOutTime;
    attendance.workHours = this.calculateWorkHours(attendance.checkIn!, checkOutTime);
    await attendance.save();
    return attendance;
  }

  async findAll(query: {
    organizationId: string;
    date?: string;
    departmentId?: string;
    status?: AttendanceStatus;
    employeeId?: string;
  }): Promise<Attendance[]> {
    const filter: any = {
      organizationId: query.organizationId,
      isDeleted: false,
    };

    if (query.date) {
      const d = new Date(query.date);
      d.setHours(0, 0, 0, 0);
      filter.date = d;
    }
    if (query.status) filter.status = query.status;
    if (query.employeeId) filter.employeeId = query.employeeId;

    if (query.departmentId) {
      const empIds = await this.employmentDetailsModel
        .find({
          organizationId: query.organizationId,
          departmentId: query.departmentId,
          isDeleted: false,
        })
        .distinct('employeeId')
        .exec();
      filter.employeeId = { $in: empIds };
    }

    return await this.attendanceModel
      .find(filter)
      .sort({ date: -1, createdAt: -1 })
      .exec();
  }

  async import(dto: ImportAttendanceDto): Promise<Attendance[]> {
    const records = dto.records.map((r) => ({
      employeeId: r.employeeId,
      organizationId: dto.organizationId,
      date: new Date(r.date),
      checkIn: r.checkIn,
      checkOut: r.checkOut,
      workHours: r.workHours,
      status: r.status,
    }));
    const saved = await this.attendanceModel.insertMany(records);
    return saved;
  }

  async export(query: { organizationId: string; date?: string; status?: AttendanceStatus }): Promise<Attendance[]> {
    return this.findAll({
      organizationId: query.organizationId,
      date: query.date,
      status: query.status,
    });
  }

  async markAttendanceAsLeave(employeeId: string, organizationId: string, date: Date): Promise<Attendance> {
    const d = new Date(date);
    d.setHours(0, 0, 0, 0);

    let attendance = await this.attendanceModel.findOne({
      employeeId,
      organizationId,
      date: d,
      isDeleted: false,
    }).exec();

    if (attendance) {
      attendance.status = AttendanceStatus.LEAVE;
      await attendance.save();
      return attendance;
    }

    attendance = new this.attendanceModel({
      employeeId,
      organizationId,
      date: d,
      status: AttendanceStatus.LEAVE,
    });
    return await attendance.save();
  }

  private getCurrentTimeString(): string {
    const now = new Date();
    const h = now.getHours().toString().padStart(2, '0');
    const m = now.getMinutes().toString().padStart(2, '0');
    return `${h}:${m}`;
  }

  private calculateWorkHours(checkIn: string, checkOut: string): number {
    const [inH, inM] = checkIn.split(':').map(Number);
    const [outH, outM] = checkOut.split(':').map(Number);
    const mins = outH * 60 + outM - (inH * 60 + inM);
    return Math.round((mins / 60) * 10) / 10;
  }
}
