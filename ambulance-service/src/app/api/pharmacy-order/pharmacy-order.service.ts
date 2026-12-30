import { Injectable, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { PharmacyOrder, MedicineItem } from 'src/app/schema/pharmacy-order.schema';
import { CreatePharmacyOrderDto, MedicineDto } from './dto/create-pharmacy-order.dto';

const generateId = () => new Types.ObjectId().toString();

@Injectable()
export class PharmacyOrderService {
  constructor(
    @InjectModel(PharmacyOrder.name)
    private readonly pharmacyOrderModel: Model<PharmacyOrder>,
  ) {}

 
  private calculateMedicinePrice(medicine: MedicineDto): number {
    const basePrice = medicine.mrp * medicine.quantity;
    const discountAmount = (basePrice * medicine.discount) / 100;
    const priceAfterDiscount = basePrice - discountAmount;
    const gstAmount = (priceAfterDiscount * medicine.gst) / 100;
    const total = priceAfterDiscount + gstAmount;
    
    // Round to 2 decimal places
    return Math.round(total * 100) / 100;
  }

  /**
   * Calculate all prices and totals for the order
   */
  private calculateOrderTotals(medicines: MedicineDto[]): {
    medicines: MedicineItem[];
    subtotal: number;
    totalDiscount: number;
    totalGST: number;
    grandTotal: number;
  } {
    let subtotal = 0;
    let totalDiscount = 0;
    let totalGST = 0;
    let grandTotal = 0;

    const processedMedicines: MedicineItem[] = medicines.map((medicine) => {
      const basePrice = medicine.mrp * medicine.quantity;
      const discountAmount = (basePrice * medicine.discount) / 100; // discount is percentage
      const priceAfterDiscount = basePrice - discountAmount;
      const gstAmount = (priceAfterDiscount * medicine.gst) / 100;
      const total = this.calculateMedicinePrice(medicine);

      subtotal += basePrice;
      totalDiscount += discountAmount; // Add calculated discount amount, not percentage
      totalGST += gstAmount;
      grandTotal += total;

      return {
        id: medicine.id,
        name: medicine.name,
        batchNumber: medicine.batchNumber || '',
        mrp: medicine.mrp,
        discount: medicine.discount, // Store discount percentage in database
        gst: medicine.gst,
        quantity: medicine.quantity,
        total: total,
      };
    });

    // Round all totals to 2 decimal places
    subtotal = Math.round(subtotal * 100) / 100;
    totalDiscount = Math.round(totalDiscount * 100) / 100;
    totalGST = Math.round(totalGST * 100) / 100;
    grandTotal = Math.round(grandTotal * 100) / 100;

    return {
      medicines: processedMedicines,
      subtotal,
      totalDiscount,
      totalGST,
      grandTotal,
    };
  }

  async create(createPharmacyOrderDto: CreatePharmacyOrderDto): Promise<PharmacyOrder> {
    // Validate medicines array
    if (!createPharmacyOrderDto.medicines || createPharmacyOrderDto.medicines.length === 0) {
      throw new BadRequestException('At least one medicine is required');
    }

    // Calculate all prices and totals
    const calculatedTotals = this.calculateOrderTotals(createPharmacyOrderDto.medicines);

    // Generate pharmacy order ID (ObjectId like driverId)
    const pharmacyOrderId = generateId();

    // Create the order
    const order = new this.pharmacyOrderModel({
      pharmacyOrderId,
      clinicId: createPharmacyOrderDto.clinicId,
      locationId: createPharmacyOrderDto.locationId,
      billingCategory: createPharmacyOrderDto.billingCategory || 'Pharmacy',
      customerName: createPharmacyOrderDto.customerName,
      phone: createPharmacyOrderDto.phone,
      date: createPharmacyOrderDto.date ? new Date(createPharmacyOrderDto.date) : new Date(),
      paymentMode: createPharmacyOrderDto.paymentMode,
      deliveryMode: createPharmacyOrderDto.deliveryMode,
      medicines: calculatedTotals.medicines,
      subtotal: calculatedTotals.subtotal,
      totalDiscount: calculatedTotals.totalDiscount,
      totalGST: calculatedTotals.totalGST,
      grandTotal: calculatedTotals.grandTotal,
    });

    

    // console.log(order);
    return await order.save();
  }

  async findAll(): Promise<PharmacyOrder[]> {
    return await this.pharmacyOrderModel.find().sort({ createdAt: -1 }).exec();
  }

  async findOne(id: string): Promise<PharmacyOrder> {
    // Try to find by MongoDB _id first, then by pharmacyOrderId
    let order = await this.pharmacyOrderModel.findById(id).exec();
    if (!order) {
      order = await this.pharmacyOrderModel.findOne({ pharmacyOrderId: id }).exec();
    }
    if (!order) {
      throw new BadRequestException(`Pharmacy order with ID ${id} not found`);
    }
    return order;
  }

  async findByClinic(clinicId: string): Promise<PharmacyOrder[]> {
    return await this.pharmacyOrderModel
      .find({ clinicId })
      .sort({ createdAt: -1 })
      .exec();
  }

  async findByLocation(locationId: string): Promise<PharmacyOrder[]> {
    return await this.pharmacyOrderModel
      .find({ locationId })
      .sort({ createdAt: -1 })
      .exec();
  }

  async findByDateRange(startDate: Date, endDate: Date): Promise<PharmacyOrder[]> {
    return await this.pharmacyOrderModel
      .find({
        date: {
          $gte: startDate,
          $lte: endDate,
        },
      })
      .sort({ createdAt: -1 })
      .exec();
  }

  async remove(id: string): Promise<PharmacyOrder> {
    // Try to delete by MongoDB _id first, then by pharmacyOrderId
    let order = await this.pharmacyOrderModel.findByIdAndDelete(id).exec();
    if (!order) {
      order = await this.pharmacyOrderModel.findOneAndDelete({ pharmacyOrderId: id }).exec();
    }
    if (!order) {
      throw new BadRequestException(`Pharmacy order with ID ${id} not found`);
    }
    return order;
  }
}
