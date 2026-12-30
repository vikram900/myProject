import { Controller, Get, Post, Patch, Body, Param, Query, HttpCode, HttpStatus, UseInterceptors, UploadedFile } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiTags, ApiConsumes, ApiBody } from '@nestjs/swagger';
import { memoryStorage } from 'multer';
import { PurchaseOrderService } from './purchase-order.service';
import { CreatePurchaseOrderDto, QueryPurchaseOrderDto } from './dto';

@ApiTags('purchase-order')
@Controller('purchase-orders')
export class PurchaseOrderController {
  constructor(private readonly purchaseOrderService: PurchaseOrderService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        vendor_id: {
          type: 'string',
          example: 'VEN12345',
          description: 'Vendor ID',
        },
        po_date: {
          type: 'string',
          format: 'date',
          example: '2025-01-01',
          description: 'PO date',
        },
        expected_delivery_date: {
          type: 'string',
          format: 'date',
          example: '2025-01-05',
          description: 'Expected delivery date',
        },
        items: {
          type: 'string',
          example: '[{"description": "Syringe", "qty": 200, "rate": 5, "tax_percent": 12}]',
          description: 'Purchase order items as JSON string',
        },
        notes: {
          type: 'string',
          example: 'Urgent delivery',
          description: 'Notes',
          required: false,
        },
        file: {
          type: 'string',
          format: 'binary',
          description: 'Purchase order file/image (optional)',
        },
      },
      required: ['vendor_id', 'po_date', 'expected_delivery_date', 'items'],
    },
  })
  @UseInterceptors(FileInterceptor('file', { storage: memoryStorage() }))
  async createPurchaseOrder(
    @UploadedFile() file: Express.Multer.File,
    @Body() body: any,
  ) {
    // Parse items if it's a string (from form-data)
    const items = typeof body.items === 'string' ? JSON.parse(body.items) : body.items;
    
    const createPODto: CreatePurchaseOrderDto = {
      vendor_id: body.vendor_id,
      po_date: body.po_date,
      expected_delivery_date: body.expected_delivery_date,
      items: items,
      notes: body.notes,
    };

    return await this.purchaseOrderService.createPurchaseOrder(createPODto, file);
  }

  @Get()
  @HttpCode(HttpStatus.OK)
  async getAllPurchaseOrders(@Query() query: QueryPurchaseOrderDto) {
    const data = await this.purchaseOrderService.getAllPurchaseOrders(query);
    return { success: true, data };
  }

  @Patch(':po_id/status')
  @HttpCode(HttpStatus.OK)
  async updatePOStatus(
    @Param('po_id') po_id: string,
    @Body() body: { status: string },
  ) {
    return await this.purchaseOrderService.updatePOStatus(po_id, body.status);
  }
}

