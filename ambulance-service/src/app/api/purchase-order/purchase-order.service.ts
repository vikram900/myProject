import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { PurchaseOrder, PurchaseOrderSchema } from 'src/app/schema/purchase-order.schema';
import { Vendor, VendorSchema } from 'src/app/schema/vendor.schema';
import { Counter, CounterSchema } from 'src/app/schema/counter.schema';
import { CreatePurchaseOrderDto, QueryPurchaseOrderDto } from './dto';
import { FileUploadService } from '@app/common';

@Injectable()
export class PurchaseOrderService {
  constructor(
    @InjectModel(PurchaseOrder.name)
    private readonly purchaseOrderModel: Model<PurchaseOrder>,
    @InjectModel(Vendor.name)
    private readonly vendorModel: Model<Vendor>,
    @InjectModel(Counter.name)
    private readonly counterModel: Model<Counter>,
    private readonly fileUploadService: FileUploadService,
  ) {}

  private async getNextPOId(): Promise<string> {
    const counter = await this.counterModel.findOneAndUpdate(
      { name: 'purchaseOrder' },
      { $inc: { sequence_value: 1 } },
      { new: true, upsert: true }
    );
    const sequence = counter.sequence_value.toString().padStart(5, '0');
    return `PO${sequence}`;
  }

  private calculateAmounts(items: any[]) {
    let subtotal = 0;
    let taxAmount = 0;

    items.forEach(item => {
      const amount = item.qty * item.rate;
      const tax = (amount * item.tax_percent) / 100;
      item.amount = amount;
      subtotal += amount;
      taxAmount += tax;
    });

    return { subtotal, tax_amount: taxAmount, total_amount: subtotal + taxAmount };
  }

  async createPurchaseOrder(createPODto: CreatePurchaseOrderDto, file?: Express.Multer.File) {
    const po_id = await this.getNextPOId();
    
    // Calculate item amounts (for invoice, not stored in PO)
    this.calculateAmounts(createPODto.items);

    let fileUrl: string | undefined;
    if (file) {
      fileUrl = await this.fileUploadService.uploadFile(file);
    }

    const purchaseOrder = new this.purchaseOrderModel({
      po_id,
      vendor_id: createPODto.vendor_id,
      po_date: new Date(createPODto.po_date),
      expected_delivery_date: new Date(createPODto.expected_delivery_date),
      items: createPODto.items,
      notes: createPODto.notes,
      file: fileUrl,
      status: 'sent',
    });

    await purchaseOrder.save();
    return { success: true, po_id };
  }


  async getAllPurchaseOrders(query: QueryPurchaseOrderDto = {}) {
    const { vendor_id, categoryId, po_date_from, po_date_to, status } = query;
    
    const pipeline: any[] = [];
    
    // Base match condition
    const $match: any = { isDeleted: false };
    
    // Filter by vendor_id
    if (vendor_id) {
      $match.vendor_id = vendor_id;
    }
    
    // Filter by status
    if (status) {
      $match.status = status;
    }
    
    // Filter by date range
    if (po_date_from || po_date_to) {
      $match.po_date = {};
      if (po_date_from) {
        $match.po_date.$gte = new Date(po_date_from);
      }
      if (po_date_to) {
        // Set end date to end of day
        const endDate = new Date(po_date_to);
        endDate.setHours(23, 59, 59, 999);
        $match.po_date.$lte = endDate;
      }
    }
    
    pipeline.push({ $match });
    
    // Join with vendor collection to get vendor details and filter by categoryId
    pipeline.push({
      $lookup: {
        from: 'vendors',
        localField: 'vendor_id',
        foreignField: 'vendor_id',
        as: 'vendorDetails',
      },
    });
    
    pipeline.push({
      $unwind: {
        path: '$vendorDetails',
        preserveNullAndEmptyArrays: true,
      },
    });
    
    // Filter by categoryId after lookup
    if (categoryId) {
      pipeline.push({
        $match: {
          'vendorDetails.categoryId': categoryId,
        },
      });
    }
    
    // Sort by po_id descending
    pipeline.push({ $sort: { po_id: -1 } });
    
    // Project fields
    pipeline.push({
      $project: {
        _id: 0,
        po_id: 1,
        vendor_id: 1,
        po_date: 1,
        expected_delivery_date: 1,
        items: 1,
        notes: 1,
        file: 1,
        status: 1,
        vendorDetails: {
          vendor_id: 1,
          name: 1,
          categoryId: 1,
          email: 1,
          phone: 1,
        },
        createdAt: 1,
        updatedAt: 1,
      },
    });
    
    const pos = await this.purchaseOrderModel.aggregate(pipeline);
    
    return pos.map(po => ({
      po_id: po.po_id,
      vendor_id: po.vendor_id,
      vendor: po.vendorDetails ? {
        vendor_id: po.vendorDetails.vendor_id,
        name: po.vendorDetails.name,
        categoryId: po.vendorDetails.categoryId,
        email: po.vendorDetails.email,
        phone: po.vendorDetails.phone,
      } : null,
      po_date: po.po_date,
      expected_delivery_date: po.expected_delivery_date,
      items: po.items,
      notes: po.notes,
      file: po.file || null,
      status: po.status,
      createdAt: po.createdAt,
      updatedAt: po.updatedAt,
    }));
  }

  async updatePOStatus(po_id: string, status: string) {
    const po = await this.purchaseOrderModel.findOne({ 
      po_id, 
      isDeleted: false 
    });

    if (!po) {
      throw new NotFoundException({ 
        success: false, 
        message: 'Purchase order not found', 
        error_code: 'PO_404' 
      });
    }

    po.status = status;
    await po.save();

    return { success: true, message: 'Purchase order updated' };
  }
}

