import { Controller, Body, Post, Get, Param, Patch, Delete, Query, HttpCode, ParseFloatPipe } from '@nestjs/common';
import { DeliveryOrdersService } from './delivery-orders.service';
import { AcceptOrderDto, CreateDeliveryOrderDto, EndRideDto, StartRiderDto, RejectOrderDto, RiderResponseDto, ReachedAtDeliveryLocationDto, VerifyDeliveryOtpDto, MarkPickupDto } from './dto/create-delivery-order.dto';
import { UpdateDeliveryOrderDto } from './dto/update-delivery-order.dto';
import { DeliveryOrderResponseDto } from './dto/delivery-order-response.dto';
import { ApiTags, ApiOperation, ApiResponse, ApiParam, ApiQuery } from '@nestjs/swagger';
import { BadRequestException } from '@nestjs/common';

@ApiTags('Delivery Orders')
@Controller('delivery-orders')
export class DeliveryOrdersController {
  constructor(private readonly deliveryOrdersService: DeliveryOrdersService) { }


  @Get('nearby-riders')
  @HttpCode(200)
  @ApiOperation({ summary: 'Get nearby riders using live location data' })
  @ApiQuery({ name: 'latitude', type: Number, required: true })
  @ApiQuery({ name: 'longitude', type: Number, required: true })
  async getNearbyRiders(
    @Query('latitude', new ParseFloatPipe()) latitude: number,
    @Query('longitude', new ParseFloatPipe()) longitude: number
  ) {
    return await this.deliveryOrdersService.getNearbyRiders(latitude, longitude);
  }

  @Post('/create-order')
  @ApiOperation({ summary: 'Create a new delivery order with automatic price calculation' })
  @ApiResponse({
    status: 201,
    description: 'Order created successfully with calculated price',
    type: DeliveryOrderResponseDto
  })
  @ApiResponse({ status: 400, description: 'Bad request' })
  async create(@Body() createDeliveryOrderDto: CreateDeliveryOrderDto) {
    if (!createDeliveryOrderDto || Object.keys(createDeliveryOrderDto).length === 0) {
      throw new BadRequestException('Request body cannot be empty');
    }

    try {
      const result = await this.deliveryOrdersService.create(createDeliveryOrderDto);

      // Return the order with additional distance and price information
      return {
        ...result.order.toObject(),
        distance: result.distance,
        calculated_price: result.price,
        message: `Order created successfully. Distance: ${result.distance.toFixed(2)} km, Price: ₹${result.price}`
      };
    } catch (error) {
      if (error.message.includes('Invalid coordinates') ||
        error.message.includes('Missing coordinates') ||
        error.message.includes('Pickup and drop locations')) {
        throw new BadRequestException(error.message);
      }
      throw error;
    }
  }

  @Post('/order/accept')
  @HttpCode(200)
  async acceptOrder(@Body() model: AcceptOrderDto) {
    return await this.deliveryOrdersService.acceptOrder(model);
  }

  @Post('/order/reject')
  @HttpCode(200)
  async rejectOrder(@Body() model: RejectOrderDto) {
    return await this.deliveryOrdersService.rejectOrder(model);
  }

  @Post('/order/start-ride')
  @HttpCode(200)
  async startRide(@Body() model: StartRiderDto) {
    return await this.deliveryOrdersService.startRide(model);
  }

  @Post('/order/end-ride')
  @HttpCode(200)
  async endRide(@Body() model: EndRideDto) {
    return await this.deliveryOrdersService.endRide(model);
  }

  // @Post('/rider-response')
  // @HttpCode(200)
  // @ApiOperation({ summary: 'Rider Accept/Reject Response API' })
  // @ApiResponse({ status: 200, description: 'Rider response processed' })
  // @ApiResponse({ status: 400, description: 'Invalid response or order already assigned' })
  // async riderResponse(@Body() model: RiderResponseDto) {
  //   return await this.deliveryOrdersService.riderResponse(model);
  // }

  // @Get('/track-delivery/:orderId')
  // @HttpCode(200)
  // @ApiOperation({ summary: 'Track Delivery - Get live tracking data' })
  // @ApiParam({ name: 'orderId', description: 'Order ID' })
  // @ApiResponse({ status: 200, description: 'Tracking data retrieved' })
  // @ApiResponse({ status: 404, description: 'Order not found' })
  // async trackDelivery(@Param('orderId') orderId: string) {
  //   return await this.deliveryOrdersService.trackDelivery(orderId);
  // }

  // @Get('status/:status')
  // @ApiOperation({ summary: 'Get orders by status' })
  // @ApiParam({ name: 'status', description: 'Order status' })
  // @ApiResponse({ status: 200, description: 'Orders filtered by status' })
  // async findByStatus(@Param('status') status: string) {
  //   return await this.deliveryOrdersService.findByStatus(status);
  // }
  @Get()
  @ApiOperation({ summary: 'Get all delivery orders' })
  @ApiResponse({ status: 200, description: 'List of all orders' })
  async findAll() {
    return await this.deliveryOrdersService.findAll();
  }
  // @Get('client/:client_id')
  // @ApiOperation({ summary: 'Get orders by client ID' })
  // @ApiParam({ name: 'client_id', description: 'Client ID' })
  // @ApiResponse({ status: 200, description: 'Orders for specific client' })
  // async findByClientId(@Param('client_id') client_id: string) {
  //   return await this.deliveryOrdersService.findByClientId(client_id);
  // }

  // @Get('category/:category')
  // @ApiOperation({ summary: 'Get orders by category' })
  // @ApiParam({ name: 'category', description: 'Order category' })
  // @ApiResponse({ status: 200, description: 'Orders filtered by category' })
  // async findByCategory(@Param('category') category: string) {
  //   return await this.deliveryOrdersService.findByCategory(category);
  // }

  

  @Get('/order/:order_id')
  @ApiOperation({ summary: 'Get order by order ID with rider responses' })
  @ApiParam({ name: 'order_id', description: 'Order ID' })
  @ApiResponse({ status: 200, description: 'Order found' })
  @ApiResponse({ status: 404, description: 'Order not found' })
  async findOne(@Param('order_id') order_id: string) {
    return await this.deliveryOrdersService.findOneWithResponses(order_id);
  }

  @Get('/order/:order_id/responses')
  @ApiOperation({ summary: 'Get all rider responses for an order' })
  @ApiParam({ name: 'order_id', description: 'Order ID' })
  @ApiResponse({ status: 200, description: 'Rider responses retrieved' })
  async getRiderResponses(@Param('order_id') order_id: string) {
    return await this.deliveryOrdersService.getRiderResponses(order_id);
  }

  @Get('/rider/:rider_id/orders')
  @ApiOperation({ summary: 'Get all orders for a specific rider with complete details' })
  @ApiParam({ name: 'rider_id', description: 'Rider ID (Driver ID)' })
  @ApiResponse({ status: 200, description: 'Rider orders with details fetched successfully' })
  @ApiResponse({ status: 404, description: 'Rider not found' })
  async getRiderOrdersByRiderId(@Param('rider_id') rider_id: string) {
    return await this.deliveryOrdersService.getRiderOrdersByRiderId(rider_id);
  }

  @Get('/driver/:driver_id/accepted-orders')
  @ApiOperation({ summary: 'Get all accepted orders for a specific driver' })
  @ApiParam({ name: 'driver_id', description: 'Driver ID' })
  @ApiResponse({ status: 200, description: 'Accepted orders fetched successfully' })
  @ApiResponse({ status: 404, description: 'Driver not found' })
  async getAcceptedOrdersByDriverId(@Param('driver_id') driver_id: string) {
    return await this.deliveryOrdersService.getAcceptedOrdersByDriverId(driver_id);
  }

  @Patch(':order_id')
  @ApiOperation({ summary: 'Update order by ID' })
  @ApiParam({ name: 'order_id', description: 'Order ID' })
  @ApiResponse({ status: 200, description: 'Order updated successfully' })
  @ApiResponse({ status: 404, description: 'Order not found' })
  async update(
    @Param('order_id') order_id: string,
    @Body() updateData: UpdateDeliveryOrderDto
  ) {
    if (!updateData || Object.keys(updateData).length === 0) {
      throw new BadRequestException('Request body cannot be empty');
    }
    return await this.deliveryOrdersService.update(order_id, updateData);
  }

  @Delete(':order_id')
  @ApiOperation({ summary: 'Delete order by ID' })
  @ApiParam({ name: 'order_id', description: 'Order ID' })
  @ApiResponse({ status: 200, description: 'Order deleted successfully' })
  @ApiResponse({ status: 404, description: 'Order not found' })
  async remove(@Param('order_id') order_id: string) {
    return await this.deliveryOrdersService.remove(order_id);
  }

  @Post('/order/reached-delivery-location')
  @HttpCode(200)
  @ApiOperation({ summary: 'Rider reached delivery location - Generate and send OTP to client' })
  @ApiResponse({ status: 200, description: 'OTP generated and sent to client successfully' })
  @ApiResponse({ status: 400, description: 'Bad request - Order not in ongoing status' })
  @ApiResponse({ status: 404, description: 'Order not found' })
  async reachedAtDeliveryLocation(@Body() dto: ReachedAtDeliveryLocationDto) {
    return await this.deliveryOrdersService.reachedAtDeliveryLocation(dto);
  }

  @Post('/order/verify-delivery-otp')
  @HttpCode(200)
  @ApiOperation({ summary: 'Verify delivery OTP and mark order as completed' })
  @ApiResponse({ status: 200, description: 'OTP verified successfully, order marked as completed' })
  @ApiResponse({ status: 400, description: 'Invalid or expired OTP' })
  @ApiResponse({ status: 404, description: 'Order not found' })
  async verifyDeliveryOtp(@Body() dto: VerifyDeliveryOtpDto) {
    return await this.deliveryOrdersService.verifyDeliveryOtp(dto);
  }

  @Post('/order/mark-pickup')
  @HttpCode(200)
  @ApiOperation({ summary: 'Mark order as picked up' })
  @ApiResponse({ status: 200, description: 'Order pickup marked successfully' })
  @ApiResponse({ status: 404, description: 'Order not found' })
  async markPickup(@Body() dto: MarkPickupDto) {
    return await this.deliveryOrdersService.markPickup(dto);
  }

 

}
