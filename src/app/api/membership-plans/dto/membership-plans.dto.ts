import { IsOptional, IsString, IsBoolean, IsEnum } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { Code } from 'src/app/schema';

export class CreateMembershipPlansDto {
    

    @ApiProperty({ description: 'Category code for the subscription', enum: Code })
    @IsEnum(Code)
    code: Code;
    
    @ApiProperty({ description: 'Human-readable category name' })
    @IsString()
    name: string;
    
    @ApiProperty({ description: 'Short description of the category', required: false })
    @IsOptional()
    @IsString()
    description?: string;
    
    @ApiProperty({ description: 'Optional icon for UI (ambulance, steering wheel, bike)', required: false })
    @IsOptional()
    @IsString()
    iconUrl?: string;
    
    @ApiProperty({ description: 'Whether this category is enabled', required: false, default: true })
    @IsOptional()
    @IsBoolean()
    isActive?: boolean;
}

export class UpdateMembershipPlansDto {
    @ApiProperty({ description: 'Machine-friendly code (e.g., AMB_AGENCY, AMB_DRIVER)', required: false })
    @IsOptional()
    @IsEnum(Code)
    code?: Code;
    
    @ApiProperty({ description: 'Human-readable category name', required: false })
    @IsOptional()
    @IsString()
    name?: string;
    
    @ApiProperty({ description: 'Short description of the category', required: false })
    @IsOptional()
    @IsString()
    description?: string;
    
    @ApiProperty({ description: 'Optional icon for UI (ambulance, steering wheel, bike)', required: false })
    @IsOptional()
    @IsString()
    iconUrl?: string;
    
    @ApiProperty({ description: 'Whether this category is enabled', required: false })
    @IsOptional()
    @IsBoolean()
    isActive?: boolean;
}

export class PaginatedMembershipPlansDto {
    @ApiProperty({ description: 'Page number', required: false, default: 1 })
    @IsOptional()
    @IsString()
    pageNumber?: string;
    
    @ApiProperty({ description: 'Page size', required: false, default: 10 })
    @IsOptional()
    @IsString()
    pageSize?: string;
    
    @ApiProperty({ description: 'Search term', required: false })
    @IsOptional()
    @IsString()
    search?: string;
    
    @ApiProperty({ description: 'Filter by active status', required: false })
    @IsOptional()
    @IsString()
    isActive?: string;
}
