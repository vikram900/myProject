import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { VendorType, VendorTypeSchema } from 'src/app/schema/vendor-type.schema';
import { VendorGstSettings, VendorGstSettingsSchema } from 'src/app/schema/vendor-gst-settings.schema';
import { Vendor, VendorSchema } from 'src/app/schema/vendor.schema';
import { Counter, CounterSchema } from 'src/app/schema/counter.schema';
import { VendorGstSettingsDto, CreateVendorTypeDto } from './dto';

@Injectable()
export class VendorSettingsService {
  constructor(
    @InjectModel(VendorType.name)
    private readonly vendorTypeModel: Model<VendorType>,
    @InjectModel(VendorGstSettings.name)
    private readonly gstSettingsModel: Model<VendorGstSettings>,
    @InjectModel(Vendor.name)
    private readonly vendorModel: Model<Vendor>,
    @InjectModel(Counter.name)
    private readonly counterModel: Model<Counter>,
  ) {}

  private async getNextVendorTypeId(): Promise<string> {
    const counter = await this.counterModel.findOneAndUpdate(
      { name: 'vendorType' },
      { $inc: { sequence_value: 1 } },
      { new: true, upsert: true }
    );
    const sequence = counter.sequence_value.toString().padStart(3, '0');
    return `VT${sequence}`;
  }

  async createVendorType(createVendorTypeDto: CreateVendorTypeDto) {
    const existing = await this.vendorTypeModel.findOne({
      name: createVendorTypeDto.name.toLowerCase(),
      isDeleted: false,
    });

    if (existing) {
      throw new BadRequestException({
        success: false,
        message: 'Vendor type with this name already exists',
        error_code: 'VENDOR_TYPE_EXISTS',
      });
    }

    const vendorTypeId = await this.getNextVendorTypeId();

    const vendorType = new this.vendorTypeModel({
      vendorTypeId,
      name: createVendorTypeDto.name.toLowerCase(),
    });

    await vendorType.save();
    return {
      success: true,
      message: 'Vendor type created successfully',
      vendorTypeId,
    };
  }

  async getVendorTypes() {
    const types = await this.vendorTypeModel
      .find({ isDeleted: false })
      .sort({ vendorTypeId: 1 })
      .lean()
      .exec();

    return types.map(type => ({
      id: type.vendorTypeId,
      name: type.name,
    }));
  }

  async saveGstSettings(gstSettingsDto: VendorGstSettingsDto) {
    // Verify vendor exists
    const vendor = await this.vendorModel.findOne({ 
      vendor_id: gstSettingsDto.vendor_id,
      isDeleted: false 
    });

    if (!vendor) {
      throw new NotFoundException({ 
        success: false, 
        message: 'Vendor not found', 
        error_code: 'VENDOR_404' 
      });
    }

    // Update or create GST settings
    const existingSettings = await this.gstSettingsModel.findOne({ 
      vendor_id: gstSettingsDto.vendor_id 
    });

    if (existingSettings) {
      existingSettings.gst_registration_type = gstSettingsDto.gst_registration_type;
      existingSettings.gst_number = gstSettingsDto.gst_number;
      existingSettings.tax_structure = gstSettingsDto.tax_structure;
      await existingSettings.save();
    } else {
      await this.gstSettingsModel.create(gstSettingsDto);
    }

    return { success: true, message: 'GST settings saved' };
  }
}

