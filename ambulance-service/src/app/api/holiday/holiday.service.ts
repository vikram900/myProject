import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Holiday, HolidayDocument } from 'src/app/schema/holiday.schema';
import { CreateHolidayDto } from './dto';
import { UpdateHolidayDto } from './dto/update-holiday.dto';

@Injectable()
export class HolidayService {
  constructor(
    @InjectModel(Holiday.name)
    private readonly holidayModel: Model<HolidayDocument>,
  ) {}

  async create(dto: CreateHolidayDto): Promise<Holiday> {
    const holiday = new this.holidayModel({
      organizationId: dto.organizationId,
      name: dto.name,
      date: new Date(dto.date),
      type: dto.type,
      description: dto.description,
    });
    return await holiday.save();
  }

  async findAll(organizationId: string, year?: number): Promise<Holiday[]> {
    const filter: any = { organizationId, isDeleted: false };
    if (year !== undefined) {
      filter.date = {
        $gte: new Date(`${year}-01-01`),
        $lte: new Date(`${year}-12-31`),
      };
    }
    return await this.holidayModel.find(filter).sort({ date: 1 }).exec();
  }

  async findOne(id: string): Promise<Holiday> {
    const holiday = await this.holidayModel.findOne({ _id: id, isDeleted: false }).exec();
    if (!holiday) {
      throw new NotFoundException(`Holiday with ID ${id} not found`);
    }
    return holiday;
  }

  async update(id: string, dto: UpdateHolidayDto): Promise<Holiday> {
    const updateData: any = { ...dto };
    if (dto.date) updateData.date = new Date(dto.date);

    const holiday = await this.holidayModel.findOneAndUpdate(
      { _id: id, isDeleted: false },
      updateData,
      { new: true },
    ).exec();

    if (!holiday) {
      throw new NotFoundException(`Holiday with ID ${id} not found`);
    }
    return holiday;
  }

  async delete(id: string): Promise<Holiday> {
    const holiday = await this.holidayModel.findOneAndUpdate(
      { _id: id, isDeleted: false },
      { isDeleted: true },
      { new: true },
    ).exec();

    if (!holiday) {
      throw new NotFoundException(`Holiday with ID ${id} not found`);
    }
    return holiday;
  }

  async export(organizationId: string, year?: number): Promise<Holiday[]> {
    return this.findAll(organizationId, year);
  }
}
