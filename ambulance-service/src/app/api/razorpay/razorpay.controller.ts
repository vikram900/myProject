import { Body, Controller, Headers, HttpCode, HttpStatus, Post, Req, Res, Get, Param, UseGuards, Query } from '@nestjs/common';
import { RazorpayService } from './razorpay.service';
import { OrderCreateDto, CreateQRCodeDto, CreatePaymentLinkDto, CreateBookingPaymentLinkDto, CashPaymentDto } from './dto';
import { ApiTags, ApiHeader, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { JwtAuthGuard } from 'src/app/helpers/graurds/auth.gaurd';
@ApiTags('razorpay')
@Controller('razorpay')
export class RazorpayController {
    constructor(private RazorpayService: RazorpayService) { }


    @Post("/order")
    // @ApiHeader({
//     name: 'x-access-token',
//     required: true
// })
    // @UseGuards(JwtAuthGuard)
    @HttpCode(200)
    async createOrder(@Body() model: OrderCreateDto) {
        return this.RazorpayService.createOrder(model)
    }

    @Post('/webhook')
    @HttpCode(HttpStatus.OK)
    async handleWebhook(
        @Req() req: Request,
        @Headers('x-razorpay-signature') razorpaySignature: string,
    ) {
        return await this.RazorpayService.webhook(razorpaySignature, req.body)
    }

    @Get('/booking-payment/:bookingNumber')
    // @ApiHeader({
//     name: 'x-access-token',
//     required: true
// })
    // @UseGuards(JwtAuthGuard)
    @HttpCode(200)
    async getBookingPaymentByNumber(@Param('bookingNumber') bookingNumber: string) {
        return this.RazorpayService.getBookingPaymentByNumber(parseInt(bookingNumber))
    }

    @Get('/booking-payment/booking/:bookingId')
    // @ApiHeader({
    //     name: 'x-access-token',
    //     required: true
    // })
    // @UseGuards(JwtAuthGuard)
    @HttpCode(200)
    async getBookingPaymentByBookingId(@Param('bookingId') bookingId: string) {
        return this.RazorpayService.getBookingPaymentByBookingId(bookingId)
    }

    // QR Code endpoints
    @Post('/qr-code')
    @ApiOperation({ summary: 'Create a new QR code' })
    @ApiResponse({ status: 201, description: 'QR code created successfully' })
    @ApiResponse({ status: 400, description: 'Bad request' })
    @HttpCode(201)
    async createQRCode(@Body() qrCodeDto: CreateQRCodeDto) {
        return this.RazorpayService.createQRCode(qrCodeDto);
    }

    @Get('/qr-code/:qrCodeId')
    @ApiOperation({ summary: 'Get QR code by ID' })
    @ApiResponse({ status: 200, description: 'QR code retrieved successfully' })
    @ApiResponse({ status: 404, description: 'QR code not found' })
    @HttpCode(200)
    async getQRCode(@Param('qrCodeId') qrCodeId: string) {
        return this.RazorpayService.getQRCode(qrCodeId);
    }

    @Get('/qr-codes')
    @ApiOperation({ summary: 'Get all QR codes' })
    @ApiResponse({ status: 200, description: 'QR codes retrieved successfully' })
    @HttpCode(200)
    async getAllQRCodes(
        @Query('count') count?: number,
        @Query('from') from?: number,
        @Query('to') to?: number
    ) {
        const options = { count, from, to };
        return this.RazorpayService.getAllQRCodes(options);
    }

    @Post('/qr-code/:qrCodeId/close')
    @ApiOperation({ summary: 'Close a QR code' })
    @ApiResponse({ status: 200, description: 'QR code closed successfully' })
    @ApiResponse({ status: 404, description: 'QR code not found' })
    @HttpCode(200)
    async closeQRCode(@Param('qrCodeId') qrCodeId: string) {
        return this.RazorpayService.closeQRCode(qrCodeId);
    }

    // Payment Link endpoints
    @Post('/payment-link')
    @ApiOperation({ summary: 'Create a new payment link' })
    @ApiResponse({ status: 201, description: 'Payment link created successfully' })
    @ApiResponse({ status: 400, description: 'Bad request' })
    @HttpCode(201)
    async createPaymentLink(@Body() paymentLinkDto: CreatePaymentLinkDto) {
        return this.RazorpayService.createPaymentLink(paymentLinkDto);
    }

    // @Post('/booking-payment-link')
    // @ApiOperation({ summary: 'Create a payment link for booking' })
    // @ApiResponse({ status: 201, description: 'Booking payment link created successfully' })
    // @ApiResponse({ status: 400, description: 'Bad request' })
    // @HttpCode(201)
    // async createBookingPaymentLink(@Body() bookingPaymentLinkDto: CreateBookingPaymentLinkDto) {
    //     return this.RazorpayService.createBookingPaymentLink(bookingPaymentLinkDto);
    // }

    @Get('/payment-link/:paymentLinkId')
    @ApiOperation({ summary: 'Get payment link by ID' })
    @ApiResponse({ status: 200, description: 'Payment link retrieved successfully' })
    @ApiResponse({ status: 404, description: 'Payment link not found' })
    @HttpCode(200)
    async getPaymentLink(@Param('paymentLinkId') paymentLinkId: string) {
        return this.RazorpayService.getPaymentLink(paymentLinkId);
    }

    @Get('/payment-links')
    @ApiOperation({ summary: 'Get all payment links' })
    @ApiResponse({ status: 200, description: 'Payment links retrieved successfully' })
    @HttpCode(200)
    async getAllPaymentLinks(
        @Query('count') count?: number,
        @Query('from') from?: number,
        @Query('to') to?: number
    ) {
        const options = { count, from, to };
        return this.RazorpayService.getAllPaymentLinks(options);
    }

    @Post('/payment-link/:paymentLinkId/cancel')
    @ApiOperation({ summary: 'Cancel a payment link' })
    @ApiResponse({ status: 200, description: 'Payment link cancelled successfully' })
    @ApiResponse({ status: 404, description: 'Payment link not found' })
    @HttpCode(200)
    async cancelPaymentLink(@Param('paymentLinkId') paymentLinkId: string) {
        return this.RazorpayService.cancelPaymentLink(paymentLinkId);
    }

    @Post('/payment-cash')
    @ApiOperation({ summary: 'Cash Payment' })
    @ApiResponse({ status: 200, description: 'Payment cash successfully' })
    @ApiResponse({ status: 404, description: 'Payment cash not found' })
    @HttpCode(200)
    async cashPayment(@Body() cashPaymentDto: CashPaymentDto) {
        return this.RazorpayService.cashPayment(cashPaymentDto);
    }
}
