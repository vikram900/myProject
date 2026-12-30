import { ApiProperty } from "@nestjs/swagger";
import { IsString, IsNumber, IsEnum, IsOptional, Min, IsNotEmpty, Matches, IsArray, ValidateNested } from "class-validator";
import { Type } from "class-transformer";
import { ShiftType } from "src/app/schema/ambulanceprice.schema";

export class PricingEntryDto {
    @ApiProperty({ example: '14:30', description: 'Start time in HH:mm format' })
    @IsNotEmpty()
    @Matches(/^([01]?[0-9]|2[0-3]):[0-5][0-9]$/, {
        message: 'Invalid time format. Use HH:mm (24-hour format)'
    })
    startTime: string;

    @ApiProperty({ example: '15:45', description: 'End time in HH:mm format' })
    @IsNotEmpty()
    @Matches(/^([01]?[0-9]|2[0-3]):[0-5][0-9]$/, {
        message: 'Invalid time format. Use HH:mm (24-hour format)'
    })
    endTime: string;

    @ApiProperty({ example: 50, description: 'Price for this time slot' })
    @IsNumber()
    @Min(0)
    price: number;
}

export class AddAmbulancePriceDto{
    @ApiProperty({ description: 'Ambulance ID' })
    @IsString()
    @IsNotEmpty()
    ambulanceId: string;

    @ApiProperty({ 
        description: 'Shift type', 
        enum: ShiftType,
        example: ShiftType.DAY_SHIFT
    })
    @IsEnum(ShiftType)
    shift: ShiftType;

    @ApiProperty({ description: 'Minimum billing amount' })
    @IsNumber()
    @Min(0)
    minBilled: number;

    @ApiProperty({ description: 'Price unit (e.g., INR, USD)' })
    @IsString()
    @IsOptional()
    priceUnit?: string;

    @ApiProperty({ description: 'Tax amount', default: 0 })
    @IsNumber()
    @Min(0)
    @IsOptional()
    tax?: number;

    @ApiProperty({ 
        description: 'Array of pricing entries with time slots and prices',
        type: [PricingEntryDto],
    })
    @IsArray()
    @ValidateNested({ each: true })
    @Type(() => PricingEntryDto)
    pricing: PricingEntryDto[];
}

export class PaginationDto {
    @ApiProperty({ required: false })
    pageNumber: number;
  
    @ApiProperty({ required: false })
    pageSize: number;
  
    @ApiProperty({ required: false })
    search: string;
}
