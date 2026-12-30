import { IS_ARRAY, IsArray, IsOptional, } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

class GalleryItemDto {
  @ApiProperty()
  fileUrl: string;

  @ApiProperty()
  imageId: string;
}
export class CreateAmbulanceDto {
    
    @IsOptional()
    @ApiProperty()
    operatorId?: string;
    
    @IsOptional()
    @ApiProperty({required:false})
    type?: string;
    @ApiProperty()
    registrationNumber:string
    @IsOptional()
    @ApiProperty({required:false})
    location?: string;
    
    @IsOptional()
    @ApiProperty({required:false})
    pricingId?: string;
    
    @IsOptional()
    @ApiProperty({required:false})
    status?: string;
    
    @IsOptional()
    @ApiProperty({required:false})
    liveLocationId?: string;
    
    @IsOptional()
    @IsArray()
    @IsOptional()
    @ApiProperty({required:false , format: 'binary' })
    gallery?: GalleryItemDto[];
    
    @IsOptional()
    @ApiProperty({required:false})
    description?: string;
    
    @IsOptional()
    @ApiProperty({required:false})
    phoneNumber?: string;
    
    @IsOptional()
    @ApiProperty({required:false})
    city?: string;
    
    @IsOptional()
    @ApiProperty({required:false})
    state?: string;
     
}

export class paginatedDataDto {
    @ApiProperty({ required: false })
    pageNumber: number;
  
    @ApiProperty({ required: false })
    pageSize: number;
  
    @ApiProperty({ required: false })
    search: string;
  }

//   export class UpdateAmbulanceDto {
//     @IsOptional()
//     @ApiProperty({required:false})
//     phoneNumber?: string;
    
//     @IsOptional()
//     @ApiProperty({required:false})
//     city?: string;
    
//     @IsOptional()
//     @ApiProperty({required:false})
//     state?: string;
//     @IsOptional()
//     @ApiProperty({required:false})
//     status?: string;
    
//     @IsOptional()
//     @ApiProperty({required:false})
//     liveLocationId?: string;
    
//     // @IsOptional()
//     // @IsArray()
//     // @IsOptional()
//     // @ApiProperty({required:false , format: 'binary' })
//     // gallery?: GalleryItemDto[];
    
//     @IsOptional()
//     @ApiProperty({required:false})
//     description?: string;
    
//     @IsOptional()
//     @ApiProperty({required:false})
//     type?: string;
    
//   }

//   export class UpdateGalleryDto {
//     @IsOptional()
    
//     @ApiProperty({ required: false, description: 'The ID of the image to update' })
//     imageId?: string;

//     @ApiProperty({ required: true, type: 'string', format: 'binary' })
//     file: any; // Required for Swagger and file upload validation
// }

export class UpdateAmbulanceDto {
  @IsOptional()
  @ApiProperty({ required: false })
  registrationNumber:string;
  @IsOptional()
  @ApiProperty({ required: false })
  phoneNumber?: string;

  @IsOptional()
  @ApiProperty({ required: false })
  city?: string;
  @IsOptional()
 
  @IsOptional()
  @ApiProperty({ required: false })
  state?: string;

  @IsOptional()
  @ApiProperty({ required: false })
  status?: string;

  @IsOptional()
  @ApiProperty({ required: false })
  description?: string;

  @IsOptional()
  @ApiProperty({ required: false })
  type?: string;

  @IsOptional()
  @ApiProperty({
      required: false,
      description: 'List of existing image IDs to update',
      type: [String], 
  })
  imageId?: string[];

  @ApiProperty({
      required: false,
      description: 'Array of new images for upload',
      type: 'string',
      format: 'binary',
      isArray: true, 
  })
  gallery: any[];
}