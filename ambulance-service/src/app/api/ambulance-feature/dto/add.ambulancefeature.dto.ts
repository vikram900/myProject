import { ApiProperty } from "@nestjs/swagger";
import { Type } from "class-transformer";
import { IsArray, IsBoolean, IsNotEmpty, IsOptional, IsString, ValidateNested } from "class-validator";

export class addAmbulanceFeatureListDto{
    @ApiProperty()
    @IsString()
    @IsNotEmpty()
    title:string;
    @ApiProperty()
    @IsString()
    @IsNotEmpty()
    type:string;
    @ApiProperty({ required: false, default: false })
    @IsOptional()
    @IsBoolean()
    isMandatory:boolean;
}

export class addAmbulanceFeatureBulkDto {
    @ApiProperty({ type: [addAmbulanceFeatureListDto] })
    @IsArray()
    @ValidateNested({ each: true })
    @Type(() => addAmbulanceFeatureListDto)
    features: addAmbulanceFeatureListDto[];
}

export class updateAmbulanceFeatureListDto{
    @ApiProperty({ required: false })
    @IsOptional()
    @IsString()
    title:string;
    @ApiProperty({ required: false })
    @IsOptional()
    @IsString()
    type:string;
    @ApiProperty({ required: false })
    @IsOptional()
    @IsBoolean()
    isMandatory:boolean;
}

export class paginatedFeatureDto {
    @ApiProperty({ required: false })
    pageNumber: number;
  
    @ApiProperty({ required: false })
    pageSize: number;
  
    @ApiProperty({ required: false })
    @IsOptional()
    @IsString()
    search: string;
    
    @ApiProperty({ required: false, description: 'Ambulance type id to filter features' })
    @IsOptional()
    @IsString()
    ambulanceTypeId: string;

    @ApiProperty({ required: false, description: 'Ambulance type title to filter features' })
    @IsOptional()
    @IsString()
    ambulanceTypeTitle: string;
  }