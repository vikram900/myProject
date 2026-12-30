import { BadRequestException, Injectable } from '@nestjs/common';
import { RazorpayGatewayService } from 'src/app/services/razorpay/razorpay.service';
import { BookingDetails, BookingPayment, Counter } from 'src/app/schema';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { OrderCreateDto, CreateQRCodeDto, CreatePaymentLinkDto, CreateBookingPaymentLinkDto, CashPaymentDto } from './dto';
import { database } from 'firebase-admin';
import { identity } from 'rxjs';

@Injectable()
export class RazorpayService {
    constructor(
        private readonly _razorpayGatewayService: RazorpayGatewayService,
        @InjectModel(BookingDetails.name) private readonly BookingModel: Model<BookingDetails>,
        @InjectModel(BookingPayment.name) private readonly BookingPaymentModel: Model<BookingPayment>,
        @InjectModel(Counter.name) private readonly CounterModel: Model<Counter>
    ) { }

    private async getNextBookingNumber(): Promise<number> {
        const counter = await this.CounterModel.findOneAndUpdate(
            { name: 'bookingPayment' },
            { $inc: { sequence_value: 1 } },
            { new: true, upsert: true }
        );
        return counter.sequence_value;
    }

    async createOrder(model: OrderCreateDto) {
        const { bookingId, userId } = model;

        const booking = await this.BookingModel.findOne({ id: bookingId }).lean();
        if (!booking) throw new BadRequestException('Invalid booking');
        const isExists = await this.BookingPaymentModel.findOne({ bookingId: bookingId }).lean();
        if (isExists) throw new BadRequestException('Booking payment already exists');

        const price = Number(booking.totalPrice);
        console.log(price, "price")
        if (!price) throw new BadRequestException('Invalid price');

        const rorder = await this._razorpayGatewayService.createOrder({
            amount: Math.round(price * 100),
            currency: 'INR',
            receipt: `receipt_${Date.now()}`,
            notes: { userId, bookingId },
        });

        const bookingNumber = await this.getNextBookingNumber();

        const savedPayment = await new this.BookingPaymentModel({
            bookingNumber: bookingNumber,
            bookingId: bookingId,
            userId: userId,
            status: rorder.status,
            razorpayOrderId: rorder.id,
            date: new Date(),
            receipt: rorder?.receipt,
            amount: rorder.amount,
            currency: rorder?.currency
        }).save();

        return {
            success: true,
            data: {
                orderId: rorder.id,
                amount: rorder.amount,
                currency: rorder.currency,
                receipt: rorder.receipt,
                status: rorder.status,
                bookingNumber: bookingNumber,
                razorpayOrderId: rorder.id
            },
            message: 'Order created successfully'
        };
    }

    async getBookingPaymentByNumber(bookingNumber: number) {
        return await this.BookingPaymentModel.findOne({ bookingNumber }).lean();
    }

    async getBookingPaymentByBookingId(bookingId: string) {
        return await this.BookingPaymentModel.findOne({ bookingId }).lean();
    }

    async webhook(signature: string, body: Record<string, any>) {
        const isValid = await this._razorpayGatewayService.verifySignature(signature, body);
        if (!isValid) throw new BadRequestException('Invalid signature');

        const event = body.event;
        const payment = body.payload?.payment?.entity;


        console.log(payment.notes.bookingId, "payment")
        switch (event) {
            case 'payment.captured':
                await this.handlePaymentCaptured(payment);
                break;

            case 'qr_code.credited':
                await this.handleQRPaymentCaptured(payment);
                break;


            case 'payment_link.paid':
                await this.handlePaymentCaptured(payment);
                break;
                case 'payment_link.partially_paid':
                await this.handlePaymentCaptured(payment);
                break;
            case 'payment.failed':
                await this.handlePaymentFailed(payment);
                break;


            default:
                // Unhandled event
                break;
        }

        return 'ok';
    }

    async handlePaymentCaptured(payment: any) {
        const {
            id: razorpayPaymentId,
            order_id: razorpayOrderId,
            method,
            status,
        } = payment;
        const bookingPayment = await this.BookingPaymentModel.findOne({ razorpayOrderId: razorpayOrderId })
        await this.BookingPaymentModel.updateOne(
            { razorpayOrderId },
            {
                $set: {
                    razorpayPaymentId,
                    status,
                    method,
                },
            },
        );
    }

    async handlePaymentFailed(payment: any) {
        const {
            id: razorpayPaymentId,
            order_id: razorpayOrderId,
            method,
            status,
        } = payment;


        await this.BookingPaymentModel.updateOne(
            { razorpayOrderId },
            {
                $set: {
                    razorpayPaymentId,
                    status,
                    method,
                },
            },
        );
    }

    async handleQRPaymentCaptured(payment: any) {
        const {
            id,
            status,
            amount,
        } = payment;
        let bookingId = payment.notes.bookingId;
        // Update the booking payment record
        await this.BookingPaymentModel.updateOne(
            { bookingId: bookingId },
            {
                $set: {
                    razorpayPaymentId:id,
                    status:status,
                    paymentMode: 'qr_code',
                    amount: amount,
                },
            },
        );
    }


    async handleLinkPaymentCaptured(payment: any) {
        const {
            id,
            method,
            status,
            amount,
            currency,
        } = payment;
        console.log(payment, "payment")
        let bookingId = payment.notes.bookingId
        console.log(bookingId, "bookingId")


        // Update the booking payment record
        await this.BookingPaymentModel.updateOne(
            { bookingId: bookingId },
            { bookingId: bookingId },
            {
                $set: {
                    razorpayPaymentId:id,
                    status:status,
                    paymentMode: 'link',
                    amount: amount,
                },
            },
        );
    }

    // QR Code methods
    async createQRCode(qrCodeDto: CreateQRCodeDto) {
        try {
            const qrCode = await this._razorpayGatewayService.createQRCode(qrCodeDto);
            const bookingNumber = await this.getNextBookingNumber();

            const savedPayment = await new this.BookingPaymentModel({
                bookingNumber: bookingNumber,
                bookingId: qrCode.notes.bookingId,
                userId: qrCode.notes.userId,
                status: qrCode.status,
                date: new Date(),
                amount: qrCode.payment_amount,
                currency: 'INR',
                qrCodeId: qrCode.id,
            }).save();
            return {
                success: true,
                data: qrCode,
                message: 'QR code created successfully'
            };

        } catch (error) {
            throw new BadRequestException(`Failed to create QR code: ${error.message}`);
        }
    }

    async getQRCode(qrCodeId: string) {
        try {
            const qrCode = await this._razorpayGatewayService.getQRCode(qrCodeId);
            return {
                success: true,
                data: qrCode,
                message: 'QR code retrieved successfully'
            };
        } catch (error) {
            throw new BadRequestException(`Failed to retrieve QR code: ${error.message}`);
        }
    }

    async getAllQRCodes(options?: { count?: number; from?: number; to?: number }) {
        try {
            const qrCodes = await this._razorpayGatewayService.getAllQRCodes(options);
            return {
                success: true,
                data: qrCodes,
                message: 'QR codes retrieved successfully'
            };
        } catch (error) {
            throw new BadRequestException(`Failed to retrieve QR codes: ${error.message}`);
        }
    }

    async closeQRCode(qrCodeId: string) {
        try {
            const result = await this._razorpayGatewayService.closeQRCode(qrCodeId);
            return {
                success: true,
                data: result,
                message: 'QR code closed successfully'
            };
        } catch (error) {
            throw new BadRequestException(`Failed to close QR code: ${error.message}`);
        }
    }

    // Payment Link methods
    async createPaymentLink(paymentLinkDto: CreatePaymentLinkDto) {
        try {
            const paymentLink = await this._razorpayGatewayService.createPaymentLink(paymentLinkDto);
            const bookingNumber = await this.getNextBookingNumber();

            const savedPayment = await new this.BookingPaymentModel({
                bookingNumber: bookingNumber,
                bookingId: paymentLink.notes.bookingId,
                userId: paymentLink.notes.userId,
                status: paymentLink.status,
                date: new Date(),
                amount: paymentLink.amount,
                currency: paymentLink.currency,
                paymentLinkId: paymentLink.id,
            }).save();
            return {
                success: true,
                data: paymentLink,
                message: 'Payment link generated successfully and sent to register mobile number'
            };
        } catch (error) {
            throw new BadRequestException(`Failed to create payment link: ${error}`);
        }
    }

    // async createBookingPaymentLink(bookingPaymentLinkDto: CreateBookingPaymentLinkDto) {
    //     try {
    //         const { bookingId, userId, customer, description, callback_url, expire_by } = bookingPaymentLinkDto;

    //         // Get booking details
    //         const booking = await this.BookingModel.findOne({ id: bookingId }).lean();
    //         if (!booking) throw new BadRequestException('Invalid booking');

    //         const price = Number(booking.totalPrice);
    //         if (!price) throw new BadRequestException('Invalid price');

    //         // Generate booking number
    //         const bookingNumber = await this.getNextBookingNumber();

    //         // Create payment link options
    //         const paymentLinkOptions = {
    //             amount: Math.round(price * 100), // Convert to paise
    //             currency: 'INR',
    //             reference_id: `booking_${bookingId}_${bookingNumber}`,
    //             description: description || `Payment for booking #${bookingNumber}`,
    //             customer: customer,
    //             notify: {
    //                 sms: true,
    //                 email: true
    //             },
    //             reminder_enable: true,
    //             callback_url: callback_url,
    //             callback_method: 'get' as const,
    //             expire_by: expire_by || Math.floor(Date.now() / 1000) + (15 * 60),
    //             notes: {
    //                 bookingId,
    //                 userId,
    //                 bookingNumber,
    //                 created_at: new Date().toISOString()
    //             }
    //         };

    //         const paymentLink = await this._razorpayGatewayService.createPaymentLink(paymentLinkOptions);

    //         // Save payment record
    //         const savedPayment = await new this.BookingPaymentModel({
    //             bookingNumber: bookingNumber,
    //             bookingId: bookingId,
    //             userId: userId,
    //             status: 'created',
    //             razorpayOrderId: paymentLink.id,
    //             date: new Date(),
    //             receipt: paymentLink.reference_id,
    //             amount: paymentLink.amount,
    //             currency: paymentLink.currency,
    //             paymentLinkId: paymentLink.id,
    //             paymentLinkUrl: paymentLink.short_url
    //         }).save();

    //         return {
    //             success: true,
    //             data: {
    //                 paymentLinkId: paymentLink.id,
    //                 paymentLinkUrl: paymentLink.short_url,
    //                 amount: paymentLink.amount,
    //                 currency: paymentLink.currency,
    //                 bookingNumber: bookingNumber,
    //                 referenceId: paymentLink.reference_id,
    //                 description: paymentLink.description,
    //                 status: paymentLink.status,
    //                 expireBy: paymentLink.expire_by
    //             },
    //             message: 'Booking payment link created successfully'
    //         };
    //     } catch (error) {
    //         throw new BadRequestException(`Failed to create booking payment link: ${error.message}`);
    //     }
    // }

    async getPaymentLink(paymentLinkId: string) {
        try {
            const paymentLink = await this._razorpayGatewayService.getPaymentLink(paymentLinkId);
            return {
                success: true,
                data: paymentLink,
                message: 'Payment link retrieved successfully'
            };
        } catch (error) {
            throw new BadRequestException(`Failed to retrieve payment link: ${error.message}`);
        }
    }

    async getAllPaymentLinks(options?: { count?: number; from?: number; to?: number }) {
        try {
            const paymentLinks = await this._razorpayGatewayService.getAllPaymentLinks(options);
            return {
                success: true,
                data: paymentLinks,
                message: 'Payment links retrieved successfully'
            };
        } catch (error) {
            throw new BadRequestException(`Failed to retrieve payment links: ${error.message}`);
        }
    }

    async cancelPaymentLink(paymentLinkId: string) {
        try {
            const result = await this._razorpayGatewayService.cancelPaymentLink(paymentLinkId);
            return {
                success: true,
                data: result,
                message: 'Payment link cancelled successfully'
            };
        } catch (error) {
            throw new BadRequestException(`Failed to cancel payment link: ${error.message}`);
        }
    }

    async cashPayment(model: CashPaymentDto) {
        const { bookingId, userId } = model;

        const booking = await this.BookingModel.findOne({ id: bookingId }).lean();
        if (!booking) throw new BadRequestException('Invalid booking');

        const price = Number(booking.totalPrice);
        if (!price) throw new BadRequestException('Invalid price');

        // const rorder = await this._razorpayGatewayService.createOrder({
        //     amount: Math.round(price * 100), 
        //     currency: 'INR',
        //     receipt: `receipt_${Date.now()}`,
        //     notes: { userId, bookingId },
        // });

        const bookingNumber = await this.getNextBookingNumber();

        const savedPayment = await new this.BookingPaymentModel({
            bookingNumber: bookingNumber,
            bookingId: bookingId,
            userId: userId,
            status: 'paid',
            paymentMode: 'cash',
            date: new Date(),
            amount: Math.round(price * 100),
            currency: 'INR',
        }).save();

        return {
            success: true,
            data: savedPayment,
            message: 'Cash payment recorded successfully'
        };
    }
}
