import { Controller, Get, Post, Body, Param, HttpCode, HttpStatus } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { VendorInvoiceService } from './vendor-invoice.service';
import { CreateInvoiceDto, AddInvoiceItemDto, UpdateInvoiceStatusDto, AddPaymentDto } from './dto';

@ApiTags('vendor-invoice')
@Controller('vendor-invoices')
export class VendorInvoiceController {
  constructor(private readonly vendorInvoiceService: VendorInvoiceService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async createInvoice(@Body() createInvoiceDto: CreateInvoiceDto) {
    return await this.vendorInvoiceService.createInvoice(createInvoiceDto);
  }

  @Post(':invoice_id/items')
  @HttpCode(HttpStatus.OK)
  async addInvoiceItem(
    @Param('invoice_id') invoice_id: string,
    @Body() itemDto: AddInvoiceItemDto,
  ) {
    return await this.vendorInvoiceService.addInvoiceItem(invoice_id, itemDto);
  }

  @Post(':invoice_id/status')
  @HttpCode(HttpStatus.OK)
  async updateInvoiceStatus(
    @Param('invoice_id') invoice_id: string,
    @Body() statusDto: UpdateInvoiceStatusDto,
  ) {
    return await this.vendorInvoiceService.updateInvoiceStatus(invoice_id, statusDto);
  }

  @Post(':invoice_id/payments')
  @HttpCode(HttpStatus.OK)
  async addPayment(
    @Param('invoice_id') invoice_id: string,
    @Body() paymentDto: AddPaymentDto,
  ) {
    return await this.vendorInvoiceService.addPayment(invoice_id, paymentDto);
  }

  @Get(':invoice_id')
  @HttpCode(HttpStatus.OK)
  async getInvoiceDetails(@Param('invoice_id') invoice_id: string) {
    return await this.vendorInvoiceService.getInvoiceDetails(invoice_id);
  }
}

