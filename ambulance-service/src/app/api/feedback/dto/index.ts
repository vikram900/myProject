import { ApiProperty } from "@nestjs/swagger";
import { IsOptional, IsString, IsNumber, IsNotEmpty, Min } from "class-validator";
import { Type } from "class-transformer";

export class CreateFeedBack {
    @ApiProperty({ description: 'Customer ID' })
    @IsString()
    @IsNotEmpty()
    customerId: string;

    @ApiProperty({ description: 'Booking ID' })
    @IsString()
    @IsNotEmpty()
    bookingId: string;

    @ApiProperty({ description: 'Rating (1-5)', required: false })
    @IsOptional()
    @IsNumber()
    rating?: number;

    @ApiProperty({ description: 'Feedback message' })
    @IsString()
    @IsNotEmpty()
    message: string;

    @ApiProperty({ description: 'Was ambulance reached on time?', required: false })
    @IsOptional()
    @IsString()
    isAmbulanceReachedOnTime?: string;

    @ApiProperty({ description: 'Ambulance staff behaviour rating', required: false })
    @IsOptional()
    @IsString()
    ambulanceStaffBehaviour?: string;

    @ApiProperty({ description: 'Medical staff behaviour rating', required: false })
    @IsOptional()
    @IsString()
    medicalStaffBehaviour?: string;

    @ApiProperty({ description: 'Ambulance cleanliness rating', required: false })
    @IsOptional()
    @IsString()
    ambulanceCleanliness?: string;

    @ApiProperty({ description: 'Medical cleanliness rating', required: false })
    @IsOptional()
    @IsString()
    medicalCleanliness?: string;

    @ApiProperty({ description: 'Payment beyond ambulance fare', required: false })
    @IsOptional()
    @IsString()
    payBeyondAmbulanceFare?: string;
}

export class FeedbackGetList {
    @ApiProperty({ description: 'Number of items per page', minimum: 1 })
    @Type(() => Number)
    @IsNumber()
    @Min(1)
    pageSize: number;

    @ApiProperty({ description: 'Page number (starts from 1)', minimum: 1 })
    @Type(() => Number)
    @IsNumber()
    @Min(1)
    pageNumber: number;

    @ApiProperty({ required: false, description: 'Filter by customer ID' })
    @IsOptional()
    @IsString()
    customerId?: string;

    @ApiProperty({ required: false, description: 'Filter by booking ID' })
    @IsOptional()
    @IsString()
    bookingId?: string;
}

export class FeedbackUpdate {
    @ApiProperty({ required: false, description: 'Updated feedback message' })
    @IsOptional()
    @IsString()
    message?: string;

    @ApiProperty({ required: false, description: 'Rating (1-5)' })
    @IsOptional()
    @IsNumber()
    rating?: number;

    @ApiProperty({ required: false, description: 'Was ambulance reached on time?' })
    @IsOptional()
    @IsString()
    isAmbulanceReachedOnTime?: string;

    @ApiProperty({ required: false, description: 'Ambulance staff behaviour rating' })
    @IsOptional()
    @IsString()
    ambulanceStaffBehaviour?: string;

    @ApiProperty({ required: false, description: 'Medical staff behaviour rating' })
    @IsOptional()
    @IsString()
    medicalStaffBehaviour?: string;

    @ApiProperty({ required: false, description: 'Ambulance cleanliness rating' })
    @IsOptional()
    @IsString()
    ambulanceCleanliness?: string;

    @ApiProperty({ required: false, description: 'Medical cleanliness rating' })
    @IsOptional()
    @IsString()
    medicalCleanliness?: string;

    @ApiProperty({ required: false, description: 'Payment beyond ambulance fare' })
    @IsOptional()
    @IsString()
    payBeyondAmbulanceFare?: string;
}