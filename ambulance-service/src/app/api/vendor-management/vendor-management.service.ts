import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Vendor, VendorSchema } from 'src/app/schema/vendor.schema';
import { Counter, CounterSchema } from 'src/app/schema/counter.schema';
import { CreateVendorDto, UpdateVendorDto } from './dto';

@Injectable()
export class VendorManagementService {
  constructor(
    @InjectModel(Vendor.name)
    private readonly vendorModel: Model<Vendor>,
    @InjectModel(Counter.name)
    private readonly counterModel: Model<Counter>,
  ) {}

  private async getNextVendorId(): Promise<string> {
    const counter = await this.counterModel.findOneAndUpdate(
      { name: 'vendor' },
      { $inc: { sequence_value: 1 } },
      { new: true, upsert: true }
    );
    const sequence = counter.sequence_value.toString().padStart(3, '0');
    return `VEN${sequence}`;
  }

  async getAllVendors() {
    const vendors = await this.vendorModel
      .find({ isDeleted: false })
      .sort({ vendor_id: 1 })
      .lean()
      .exec();
    
    return vendors.map(vendor => {
      const { isDeleted, __v, _id, ...vendorData } = vendor;
      return vendorData;
    });
  }

  async createVendor(createVendorDto: CreateVendorDto) {
    const vendor_id = await this.getNextVendorId();
    
    const vendor = new this.vendorModel({
      vendor_id,
      ...createVendorDto,
      status: 'active',
    });

    await vendor.save();
    return { success: true, message: 'Vendor created successfully', vendor_id };
  }

  async updateVendor(vendor_id: string, updateVendorDto: UpdateVendorDto) {
    const vendor = await this.vendorModel.findOne({ 
      vendor_id, 
      isDeleted: false 
    });

    if (!vendor) {
      throw new NotFoundException({ 
        success: false, 
        message: 'Vendor not found', 
        error_code: 'VENDOR_404' 
      });
    }

    // Handle nested contact_person update
    if (updateVendorDto.contact_person) {
      vendor.contact_person = {
        ...vendor.contact_person,
        ...updateVendorDto.contact_person,
      };
      delete updateVendorDto.contact_person;
    }

    Object.assign(vendor, updateVendorDto);
    await vendor.save();

    return { success: true, message: 'Vendor updated' };
  }

  async updateVendorStatus(vendor_id: string, status: string) {
    const vendor = await this.vendorModel.findOne({ 
      vendor_id, 
      isDeleted: false 
    });

    if (!vendor) {
      throw new NotFoundException({ 
        success: false, 
        message: 'Vendor not found', 
        error_code: 'VENDOR_404' 
      });
    }

    vendor.status = status;
    await vendor.save();

    return { 
      success: true, 
      message: `Vendor ${status}` 
    };
  }
}

