import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Renewal, RenewalSchema } from 'src/app/schema/renewal.schema';
import { Counter, CounterSchema } from 'src/app/schema/counter.schema';
import { CreateRenewalDto } from './dto';

@Injectable()
export class RenewalService {
  constructor(
    @InjectModel(Renewal.name)
    private readonly renewalModel: Model<Renewal>,
    @InjectModel(Counter.name)
    private readonly counterModel: Model<Counter>,
  ) {}

  private async getNextRenewalId(): Promise<string> {
    const counter = await this.counterModel.findOneAndUpdate(
      { name: 'renewal' },
      { $inc: { sequence_value: 1 } },
      { new: true, upsert: true }
    );
    const sequence = counter.sequence_value.toString().padStart(5, '0');
    return `REN${sequence}`;
  }

  async createRenewal(createRenewalDto: CreateRenewalDto) {
    const renewal_id = await this.getNextRenewalId();

    const renewal = new this.renewalModel({
      renewal_id,
      ...createRenewalDto,
      warranty_start: new Date(createRenewalDto.warranty_start),
      warranty_end: new Date(createRenewalDto.warranty_end),
      renewal_due_date: new Date(createRenewalDto.renewal_due_date),
      status: 'active',
    });

    await renewal.save();
    return { success: true, renewal_id };
  }

  async getUpcomingRenewals() {
    const today = new Date();
    const renewals = await this.renewalModel.find({
      isDeleted: false,
      renewal_due_date: { $gte: today },
    }).sort({ renewal_due_date: 1 }).exec();

    return renewals.map(renewal => ({
      renewal_id: renewal.renewal_id,
      title: renewal.title,
      renewal_due_date: renewal.renewal_due_date,
      status: renewal.status,
      warranty_end: renewal.warranty_end,
    }));
  }

  async updateRenewalStatus(renewal_id: string, status: string) {
    const renewal = await this.renewalModel.findOne({ 
      renewal_id, 
      isDeleted: false 
    });

    if (!renewal) {
      throw new NotFoundException({ 
        success: false, 
        message: 'Renewal not found', 
        error_code: 'RENEWAL_404' 
      });
    }

    renewal.status = status;
    await renewal.save();

    return { success: true, message: 'Renewal status updated' };
  }
}

