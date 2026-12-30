import { IsOptional, IsString, IsEnum, IsNumber, IsDateString, IsUUID, Min, Max } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { SubscriptionStatus, CategoryCode } from 'src/app/schema';

export class CreateMembershipSubscriptionDto {
    @ApiProperty({ description: 'User ID who owns the subscription' })
    @IsString()
    userId: string;
    
    @ApiProperty({ description: 'ID of the membership plan purchased' })
    @IsString()
    planId: string;
    
    @ApiProperty({ description: 'Category code for the subscription', enum: CategoryCode })
    @IsEnum(CategoryCode)
    categoryCode: CategoryCode;
    
    @ApiProperty({ description: 'Subscription status', enum: SubscriptionStatus, default: SubscriptionStatus.PENDING })
    @IsOptional()
    @IsEnum(SubscriptionStatus)
    status?: SubscriptionStatus;
    
    @ApiProperty({ description: 'Start date of subscription (ISO date string)' })
    @IsDateString()
    fromDate: string;
    
    @ApiProperty({ description: 'End date of subscription (ISO date string)' })
    @IsDateString()
    tillDate: string;
    
    @ApiProperty({ description: 'Price paid for the subscription' })
    @Type(() => Number)
    @IsNumber()
    @Min(0, { message: 'pricePaid must be a non-negative number' })
    pricePaid: number;
    
    @ApiProperty({ description: 'Currency code (ISO)', default: 'INR' })
    @IsOptional()
    @IsString()
    currency?: string;
    
    @ApiProperty({ description: 'Name of the plan at purchase time' })
    @IsString()
    planName: string;
    
    @ApiProperty({ description: 'Payment transaction ID' })
    @IsString()
    paymentId: string;
}

export class UpdateMembershipSubscriptionDto {
    @ApiProperty({ description: 'User ID who owns the subscription', required: false })
    @IsOptional()
    @IsString()
    userId?: string;
    
    @ApiProperty({ description: 'ID of the membership plan purchased', required: false })
    @IsOptional()
    @IsString()
    planId?: string;
    
    @ApiProperty({ description: 'Category code for the subscription', enum: CategoryCode, required: false })
    @IsOptional()
    @IsEnum(CategoryCode)
    categoryCode?: CategoryCode;
    
    @ApiProperty({ description: 'Subscription status', enum: SubscriptionStatus, required: false })
    @IsOptional()
    @IsEnum(SubscriptionStatus)
    status?: SubscriptionStatus;
    
    @ApiProperty({ description: 'Start date of subscription (ISO date string)', required: false })
    @IsOptional()
    @IsDateString()
    fromDate?: string;
    
    @ApiProperty({ description: 'End date of subscription (ISO date string)', required: false })
    @IsOptional()
    @IsDateString()
    tillDate?: string;
    
    @ApiProperty({ description: 'Price paid for the subscription', required: false })
    @IsOptional()
    @Type(() => Number)
    @IsNumber()
    @Min(0, { message: 'pricePaid must be a non-negative number' })
    pricePaid?: number;
    
    @ApiProperty({ description: 'Currency code (ISO)', required: false })
    @IsOptional()
    @IsString()
    currency?: string;
    
    @ApiProperty({ description: 'Name of the plan at purchase time', required: false })
    @IsOptional()
    @IsString()
    planName?: string;
    
    @ApiProperty({ description: 'Payment transaction ID', required: false })
    @IsOptional()
    @IsString()
    paymentId?: string;
}

export class PaginatedMembershipSubscriptionsDto {
    @ApiProperty({ description: 'Page number', required: false, default: 1 })
    @IsOptional()
    @Type(() => Number)
    @IsNumber()
    @Min(1, { message: 'pageNumber must be at least 1' })
    pageNumber?: number;
    
    @ApiProperty({ description: 'Page size', required: false, default: 10 })
    @IsOptional()
    @Type(() => Number)
    @IsNumber()
    @Min(1, { message: 'pageSize must be at least 1' })
    @Max(100, { message: 'pageSize must not exceed 100' })
    pageSize?: number;
    
    @ApiProperty({ description: 'Search term', required: false })
    @IsOptional()
    @IsString()
    search?: string;
    
    @ApiProperty({ description: 'Filter by user ID', required: false })
    @IsOptional()
    @IsString()
    userId?: string;
    
    @ApiProperty({ description: 'Filter by plan ID', required: false })
    @IsOptional()
    @IsString()
    planId?: string;
    
    @ApiProperty({ description: 'Filter by category code', enum: CategoryCode, required: false })
    @IsOptional()
    @IsEnum(CategoryCode)
    categoryCode?: CategoryCode;
    
    @ApiProperty({ description: 'Filter by status', enum: SubscriptionStatus, required: false })
    @IsOptional()
    @IsEnum(SubscriptionStatus)
    status?: SubscriptionStatus;
    
    @ApiProperty({ description: 'Filter by date range - from date (ISO)', required: false })
    @IsOptional()
    @IsDateString()
    fromDate?: string;
    
    @ApiProperty({ description: 'Filter by date range - to date (ISO)', required: false })
    @IsOptional()
    @IsDateString()
    toDate?: string;
}
