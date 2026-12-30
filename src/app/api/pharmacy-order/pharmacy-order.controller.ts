import {
  Controller,
  Post,
  Get,
  Delete,
  Body,
  Param,
  Query,
  HttpCode,
  HttpStatus,
  BadRequestException,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiParam, ApiQuery } from '@nestjs/swagger';
import { PharmacyOrderService } from './pharmacy-order.service';
import { CreatePharmacyOrderDto } from './dto/create-pharmacy-order.dto';

@ApiTags('Pharmacy Orders')
@Controller('pharmacy-orders')
export class PharmacyOrderController {
  constructor(private readonly pharmacyOrderService: PharmacyOrderService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Create a new pharmacy order with automatic price calculation' })
  @ApiResponse({
    status: 201,
    description: 'Pharmacy order created successfully with calculated prices',
  })
  @ApiResponse({ status: 400, description: 'Bad request - Invalid input data' })
  async create(@Body() createPharmacyOrderDto: CreatePharmacyOrderDto) {
    if (!createPharmacyOrderDto || Object.keys(createPharmacyOrderDto).length === 0) {
      throw new BadRequestException('Request body cannot be empty');
    }

    try {
      const order = await this.pharmacyOrderService.create(createPharmacyOrderDto);
      return {
        status: true,
        message: 'Pharmacy order created successfully',
        data: order,
      };
    } catch (error) {
      throw new BadRequestException(error.message || 'Failed to create pharmacy order');
    }
  }

  @Get()
  @ApiOperation({ summary: 'Get all pharmacy orders' })
  @ApiResponse({ status: 200, description: 'List of all pharmacy orders' })
  async findAll() {
    const orders = await this.pharmacyOrderService.findAll();
    return {
      status: true,
      message: 'Pharmacy orders fetched successfully',
      data: orders,
      count: orders.length,
    };
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get pharmacy order by ID' })
  @ApiParam({ name: 'id', description: 'Pharmacy order ID' })
  @ApiResponse({ status: 200, description: 'Pharmacy order found' })
  @ApiResponse({ status: 404, description: 'Pharmacy order not found' })
  async findOne(@Param('id') id: string) {
    const order = await this.pharmacyOrderService.findOne(id);
    return {
      status: true,
      message: 'Pharmacy order fetched successfully',
      data: order,
    };
  }

  @Get('clinic/:clinicId')
  @ApiOperation({ summary: 'Get pharmacy orders by clinic ID' })
  @ApiParam({ name: 'clinicId', description: 'Clinic ID' })
  @ApiResponse({ status: 200, description: 'Pharmacy orders for the clinic' })
  async findByClinic(@Param('clinicId') clinicId: string) {
    const orders = await this.pharmacyOrderService.findByClinic(clinicId);
    return {
      status: true,
      message: 'Pharmacy orders fetched successfully',
      data: orders,
      count: orders.length,
    };
  }

  @Get('location/:locationId')
  @ApiOperation({ summary: 'Get pharmacy orders by location ID' })
  @ApiParam({ name: 'locationId', description: 'Location ID' })
  @ApiResponse({ status: 200, description: 'Pharmacy orders for the location' })
  async findByLocation(@Param('locationId') locationId: string) {
    const orders = await this.pharmacyOrderService.findByLocation(locationId);
    return {
      status: true,
      message: 'Pharmacy orders fetched successfully',
      data: orders,
      count: orders.length,
    };
  }

  @Get('date-range/query')
  @ApiOperation({ summary: 'Get pharmacy orders by date range' })
  @ApiQuery({ name: 'startDate', required: true, description: 'Start date (ISO string)' })
  @ApiQuery({ name: 'endDate', required: true, description: 'End date (ISO string)' })
  @ApiResponse({ status: 200, description: 'Pharmacy orders in the date range' })
  async findByDateRange(
    @Query('startDate') startDate: string,
    @Query('endDate') endDate: string,
  ) {
    if (!startDate || !endDate) {
      throw new BadRequestException('startDate and endDate are required');
    }

    const orders = await this.pharmacyOrderService.findByDateRange(
      new Date(startDate),
      new Date(endDate),
    );
    return {
      status: true,
      message: 'Pharmacy orders fetched successfully',
      data: orders,
      count: orders.length,
    };
  }

  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Delete pharmacy order by ID' })
  @ApiParam({ name: 'id', description: 'Pharmacy order ID' })
  @ApiResponse({ status: 200, description: 'Pharmacy order deleted successfully' })
  @ApiResponse({ status: 404, description: 'Pharmacy order not found' })
  async remove(@Param('id') id: string) {
    const order = await this.pharmacyOrderService.remove(id);
    return {
      status: true,
      message: 'Pharmacy order deleted successfully',
      data: order,
    };
  }
}
