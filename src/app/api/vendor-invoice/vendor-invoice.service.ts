import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { VendorInvoice, VendorInvoiceSchema } from 'src/app/schema/vendor-invoice.schema';
import { Counter, CounterSchema } from 'src/app/schema/counter.schema';
import { CreateInvoiceDto, AddInvoiceItemDto, UpdateInvoiceStatusDto, AddPaymentDto } from './dto';

@Injectable()
export class VendorInvoiceService {
  constructor(
    @InjectModel(VendorInvoice.name)
    private readonly invoiceModel: Model<VendorInvoice>,
    @InjectModel(Counter.name)
    private readonly counterModel: Model<Counter>,
  ) {}

  private async getNextInvoiceId(): Promise<string> {
    const counter = await this.counterModel.findOneAndUpdate(
      { name: 'vendorInvoice' },
      { $inc: { sequence_value: 1 } },
      { new: true, upsert: true }
    );
    const sequence = counter.sequence_value.toString().padStart(6, '0');
    return `INV${sequence}`;
  }

  async createInvoice(createInvoiceDto: CreateInvoiceDto) {
    const invoice_id = await this.getNextInvoiceId();

    const invoice = new this.invoiceModel({
      invoice_id,
      ...createInvoiceDto,
      invoice_date: new Date(createInvoiceDto.invoice_date),
      due_date: new Date(createInvoiceDto.due_date),
      paid_amount: 0,
      balance_amount: createInvoiceDto.total_amount,
      status: 'pending',
    });

    await invoice.save();
    return { success: true, invoice_id };
  }

  async addInvoiceItem(invoice_id: string, itemDto: AddInvoiceItemDto) {
    const invoice = await this.invoiceModel.findOne({ 
      invoice_id, 
      isDeleted: false 
    });

    if (!invoice) {
      throw new NotFoundException({ 
        success: false, 
        message: 'Invoice not found', 
        error_code: 'INVOICE_404' 
      });
    }

    const amount = itemDto.quantity * itemDto.rate;
    const taxAmount = (amount * itemDto.tax_percent) / 100;
    const itemAmount = amount + taxAmount;

    invoice.items.push({
      ...itemDto,
      amount: itemAmount,
    });

    // Recalculate totals
    let newSubtotal = 0;
    let newTaxAmount = 0;
    invoice.items.forEach(item => {
      const itemSubtotal = item.quantity * item.rate;
      const itemTax = (itemSubtotal * item.tax_percent) / 100;
      newSubtotal += itemSubtotal;
      newTaxAmount += itemTax;
    });

    invoice.subtotal = newSubtotal;
    invoice.tax_amount = newTaxAmount;
    invoice.total_amount = newSubtotal + newTaxAmount;
    invoice.balance_amount = invoice.total_amount - invoice.paid_amount;

    await invoice.save();
    return { success: true, message: 'Invoice item added' };
  }

  async updateInvoiceStatus(invoice_id: string, statusDto: UpdateInvoiceStatusDto) {
    const invoice = await this.invoiceModel.findOne({ 
      invoice_id, 
      isDeleted: false 
    });

    if (!invoice) {
      throw new NotFoundException({ 
        success: false, 
        message: 'Invoice not found', 
        error_code: 'INVOICE_404' 
      });
    }

    const oldStatus = invoice.status;
    invoice.status = statusDto.new_status;

    invoice.logs.push({
      action: 'status_update',
      action_by: statusDto.action_by,
      comment: statusDto.comment,
      timestamp: new Date(),
      old_status: oldStatus,
      new_status: statusDto.new_status,
    });

    await invoice.save();
    return { success: true, message: 'Invoice status updated' };
  }

  async addPayment(invoice_id: string, paymentDto: AddPaymentDto) {
    const invoice = await this.invoiceModel.findOne({ 
      invoice_id, 
      isDeleted: false 
    });

    if (!invoice) {
      throw new NotFoundException({ 
        success: false, 
        message: 'Invoice not found', 
        error_code: 'INVOICE_404' 
      });
    }

    invoice.payments.push({
      amount: paymentDto.amount,
      payment_date: new Date(paymentDto.payment_date),
      mode: paymentDto.mode,
      reference_no: paymentDto.reference_no,
      notes: paymentDto.notes,
      created_at: new Date(),
    });

    invoice.paid_amount += paymentDto.amount;
    invoice.balance_amount = invoice.total_amount - invoice.paid_amount;

    // Update status based on payment
    let newStatus = invoice.status;
    if (invoice.balance_amount <= 0) {
      newStatus = 'paid';
    } else if (invoice.paid_amount > 0 && invoice.paid_amount < invoice.total_amount) {
      newStatus = 'partial_paid';
    }

    invoice.status = newStatus;

    await invoice.save();

    return {
      success: true,
      updatedPaid: invoice.paid_amount,
      updatedBalance: invoice.balance_amount,
      newStatus: invoice.status,
    };
  }

  async getInvoiceDetails(invoice_id: string) {
    const invoice = await this.invoiceModel.findOne({ 
      invoice_id, 
      isDeleted: false 
    });

    if (!invoice) {
      throw new NotFoundException({ 
        success: false, 
        message: 'Invoice not found', 
        error_code: 'INVOICE_404' 
      });
    }

    return {
      success: true,
      invoice: invoice.toObject(),
      items: invoice.items,
      payments: invoice.payments,
      logs: invoice.logs,
    };
  }
}

