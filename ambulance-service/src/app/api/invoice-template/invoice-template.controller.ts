import {
  Controller,
  Post,
  Body,
  HttpStatus,
  HttpCode,
  Get,
  Param,
  Patch,
  Delete,
  Query,
  BadRequestException,
  Res,
} from '@nestjs/common';
import { ApiTags, ApiQuery, ApiResponse, ApiOperation } from '@nestjs/swagger';
import { InvoiceTemplateService } from './invoice-template.service';
import { CreateInvoiceTemplateDto, UpdateInvoiceTemplateDto } from './dto';
import { Response } from 'express';

@ApiTags('Invoice Template')
@Controller('invoice-template')
export class InvoiceTemplateController {
  constructor(private readonly invoiceTemplateService: InvoiceTemplateService) {}

  @Post('/create')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Create a new invoice template' })
  @ApiResponse({ status: 200, description: 'Invoice template created successfully' })
  @ApiResponse({ status: 400, description: 'Bad request' })
  async create(@Body() createInvoiceTemplateDto: CreateInvoiceTemplateDto) {
    try {
      const data = await this.invoiceTemplateService.create(createInvoiceTemplateDto);
      return data;
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }

  @Get('/list')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Get all invoice templates with pagination and filtering' })
  @ApiQuery({ name: 'user_id', required: false, type: String })
  @ApiQuery({ name: 'sortBy', required: false, type: String })
  @ApiQuery({ name: 'sortOrder', required: false, type: String })
  @ApiQuery({ name: 'skip', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiResponse({ status: 200, description: 'Invoice templates retrieved successfully' })
  async findAll(
    @Query('user_id') userId?: string,
    @Query('sortBy') sortBy?: string,
    @Query('sortOrder') sortOrder?: string,
    @Query('skip') skip?: number,
    @Query('limit') limit?: number,
  ) {
    try {
      const filters = userId ? { user_id: userId } : {};
      const defaultSort = { createdAt: -1 };
      const sort = sortBy ? { [sortBy]: sortOrder === 'desc' ? -1 : 1 } : defaultSort;
      const paginationSkip = skip ? Number(skip) : 0;
      const paginationLimit = limit ? Number(limit) : null;

      const data = await this.invoiceTemplateService.findAll(
        filters,
        sort,
        paginationSkip,
        paginationLimit,
      );
      return data;
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }

  @Get('/user/:userId')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Get all invoice templates for a specific user' })
  @ApiResponse({ status: 200, description: 'Invoice templates retrieved successfully' })
  @ApiResponse({ status: 400, description: 'Bad request' })
  async findByUserId(@Param('userId') userId: string) {
    try {
      const data = await this.invoiceTemplateService.findByUserId(userId);
      return data;
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }

  @Get('/:id')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Get a specific invoice template by ID' })
  @ApiResponse({ status: 200, description: 'Invoice template retrieved successfully' })
  @ApiResponse({ status: 404, description: 'Invoice template not found' })
  async findOne(@Param('id') id: string) {
    try {
      const data = await this.invoiceTemplateService.findOne(id);
      return data;
    } catch (error) {
      throw error;
    }
  }

  @Patch('/update/:id')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Update an invoice template' })
  @ApiResponse({ status: 200, description: 'Invoice template updated successfully' })
  @ApiResponse({ status: 404, description: 'Invoice template not found' })
  @ApiResponse({ status: 400, description: 'Bad request' })
  async update(
    @Param('id') id: string,
    @Body() updateInvoiceTemplateDto: UpdateInvoiceTemplateDto,
  ) {
    try {
      const data = await this.invoiceTemplateService.update(id, updateInvoiceTemplateDto);
      return data;
    } catch (error) {
      throw error;
    }
  }

  @Delete('/delete/:id')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Soft delete an invoice template' })
  @ApiResponse({ status: 200, description: 'Invoice template deleted successfully' })
  @ApiResponse({ status: 404, description: 'Invoice template not found' })
  async remove(@Param('id') id: string) {
    try {
      const data = await this.invoiceTemplateService.remove(id);
      return data;
    } catch (error) {
      throw error;
    }
  }

  @Delete('/hard-delete/:id')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Permanently delete an invoice template' })
  @ApiResponse({ status: 200, description: 'Invoice template permanently deleted successfully' })
  @ApiResponse({ status: 404, description: 'Invoice template not found' })
  async hardDelete(@Param('id') id: string) {
    try {
      const data = await this.invoiceTemplateService.hardDelete(id);
      return data;
    } catch (error) {
      throw error;
    }
  }
  
  @Get('/download/invoice/:bookingId')
  // @ApiHeader({
//     name: 'x-access-token',
//     required: true
// })
  // @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Generate and download PDF' })
  @ApiResponse({
    status: 200,
    description: 'PDF file',
    content: {
      'application/pdf': {
        schema: { type: 'string', format: 'binary' },
      },
    },
  })
  async downloadPdf(@Param('bookingId') id :string, @Res() res: Response) {
    await this.invoiceTemplateService.generateFile(res,id)
  }

}
