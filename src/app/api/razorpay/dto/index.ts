import { ApiProperty } from "@nestjs/swagger";
import { IsEnum, IsString, IsOptional, IsNumber, IsBoolean, IsObject, IsEmail, IsDateString, ValidateNested } from "class-validator";
import { Type } from "class-transformer";

export class OrderCreateDto {
    @ApiProperty()
    bookingId: string;

    @ApiProperty()
    userId: string;
}

export class CreateQRCodeDto {
    @ApiProperty({ enum: ['upi_qr', 'bharat_qr'], description: 'Type of QR code to create' })
    @IsEnum(['upi_qr', 'bharat_qr'])
    type: 'upi_qr' | 'bharat_qr';

    @ApiProperty({ description: 'Name for the QR code' })
    @IsString()
    name: string;

    @ApiProperty({ enum: ['single_use', 'multiple_use'], description: 'Usage type of the QR code' })
    @IsEnum(['single_use', 'multiple_use'])
    usage: 'single_use' | 'multiple_use';

    @ApiProperty({ description: 'Whether the QR code has a fixed amount', required: false })
    @IsOptional()
    @IsBoolean()
    fixed_amount?: boolean;

    @ApiProperty({ description: 'Payment amount in paise (only for fixed amount QR codes)', required: false })
    @IsOptional()
    @IsNumber()
    payment_amount?: number;

    @ApiProperty({ description: 'Description of the QR code', required: false })
    @IsOptional()
    @IsString()
    description?: string;

    @ApiProperty({ description: 'Customer ID (for dynamic QR codes)', required: false })
    @IsOptional()
    @IsString()
    customer_id?: string;

    @ApiProperty({ description: 'Close by timestamp (Unix timestamp)', required: false })
    @IsOptional()
    @IsNumber()
    close_by?: number;

    @ApiProperty({ description: 'Additional notes for the QR code', required: false })
    @IsOptional()
    @IsObject()
    notes?: Record<string, any>;
}

// Payment Link DTOs
export class PaymentLinkCustomerDto {
    @ApiProperty({ description: 'Customer name' })
    @IsString()
    name: string;

    @ApiProperty({ description: 'Customer contact number' })
    @IsString()
    contact: string;

    @ApiProperty({ description: 'Customer email' })
    @IsEmail()
    email: string;
}

export class PaymentLinkNotifyDto {
    @ApiProperty({ description: 'Send SMS notification', required: false })
    @IsOptional()
    @IsBoolean()
    sms?: boolean;

    @ApiProperty({ description: 'Send email notification', required: false })
    @IsOptional()
    @IsBoolean()
    email?: boolean;
}

export class CreatePaymentLinkDto {
    @ApiProperty({ description: 'Amount in paise (e.g., 1000 for ₹10)' })
    @IsNumber()
    amount: number;

    @ApiProperty({ description: 'Currency code (e.g., INR)', default: 'INR' })
    @IsString()
    @IsOptional()
    currency?: string;

    @ApiProperty({ description: 'Accept partial payments', required: false })
    @IsOptional()
    @IsBoolean()
    accept_partial?: boolean;

    @ApiProperty({ description: 'First minimum partial amount in paise', required: false })
    @IsOptional()
    @IsNumber()
    first_min_partial_amount?: number;

    @ApiProperty({ description: 'Expiry timestamp (Unix timestamp)', required: false })
    @IsOptional()
    @IsNumber()
    expire_by?: number;

    @ApiProperty({ description: 'Reference ID for the payment link', required: false })
    @IsOptional()
    @IsString()
    reference_id?: string;

    @ApiProperty({ description: 'Description of the payment', required: false })
    @IsOptional()
    @IsString()
    description?: string;

    @ApiProperty({ description: 'Customer details', required: false })
    @IsOptional()
    @ValidateNested()
    @Type(() => PaymentLinkCustomerDto)
    customer?: PaymentLinkCustomerDto;

    @ApiProperty({ description: 'Notification preferences', required: false })
    @IsOptional()
    @ValidateNested()
    @Type(() => PaymentLinkNotifyDto)
    notify?: PaymentLinkNotifyDto;

    @ApiProperty({ description: 'Enable payment reminders', required: false })
    @IsOptional()
    @IsBoolean()
    reminder_enable?: boolean;

    @ApiProperty({ description: 'Additional notes', required: false })
    @IsOptional()
    @IsObject()
    notes?: Record<string, any>;

    @ApiProperty({ description: 'Callback URL for payment completion', required: false })
    @IsOptional()
    @IsString()
    callback_url?: string;

    @ApiProperty({ description: 'Callback method (get/post)', required: false })
    @IsOptional()
    @IsEnum(['get', 'post'])
    callback_method?: 'get' | 'post';
}

export class CreateBookingPaymentLinkDto {
    @ApiProperty({ description: 'Booking ID' })
    @IsString()
    bookingId: string;

    @ApiProperty({ description: 'User ID' })
    @IsString()
    userId: string;

    @ApiProperty({ description: 'Customer details', required: false })
    @IsOptional()
    @ValidateNested()
    @Type(() => PaymentLinkCustomerDto)
    customer?: PaymentLinkCustomerDto;

    @ApiProperty({ description: 'Payment description', required: false })
    @IsOptional()
    @IsString()
    description?: string;

    @ApiProperty({ description: 'Callback URL for payment completion', required: false })
    @IsOptional()
    @IsString()
    callback_url?: string;

    @ApiProperty({ description: 'Expiry timestamp (Unix timestamp)', required: false })
    @IsOptional()
    @IsNumber()
    expire_by?: number;
}

export class CashPaymentDto {
    @ApiProperty()
    bookingId: string;

    @ApiProperty()
    userId: string;
}