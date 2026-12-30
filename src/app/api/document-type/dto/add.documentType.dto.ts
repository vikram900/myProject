import { IsOptional, IsArray, IsEnum, IsNotEmpty } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export enum DocumentTypeEnum {
    DL = 'DL',
    POLLUTION = 'pollution',
    RC = 'RC',
    INSURANCE = 'insurance'
}

export class CreateDocumentTypeDto {
    @ApiProperty({ 
        enum: DocumentTypeEnum,
        description: "Document type: DL (Driving License), pollution, RC (Registration Certificate), or insurance",
        example: DocumentTypeEnum.DL
    })
    @IsEnum(DocumentTypeEnum, { message: 'Title must be one of: DL, pollution, RC, insurance' })
    @IsNotEmpty()
    title: DocumentTypeEnum;

    @ApiProperty()
    driverId: string;

    @IsOptional()
    @ApiProperty({ required: false, type: 'string', format: 'binary', description: "Single image for the document" })
    image?: Express.Multer.File;
}

export class BulkCreateDocumentTypeDto {
    @ApiProperty()
    driverId: string;

    @IsOptional()
    @ApiProperty({ 
        required: false, 
        type: 'string', 
        format: 'binary',
        description: "Driving License image (single image)"
    })
    dlImage?: Express.Multer.File[];

    @IsOptional()
    @ApiProperty({ 
        required: false, 
        type: 'string', 
        format: 'binary',
        description: "RC (Registration Certificate) image (single image)"
    })
    rcImage?: Express.Multer.File[];

    @IsOptional()
    @ApiProperty({ 
        required: false, 
        type: 'string', 
        format: 'binary',
        description: "Insurance image (single image)"
    })
    insuranceImage?: Express.Multer.File[];

    @IsOptional()
    @ApiProperty({ 
        required: false, 
        type: 'string', 
        format: 'binary',
        description: "Pollution Certificate image (single image)"
    })
    pollutionCertificateImage?: Express.Multer.File[];
}

export class UpdateDocumentTypeDto {
    @ApiProperty({ 
        enum: DocumentTypeEnum,
        required: false,
        description: "Document type: DL (Driving License), pollution, RC (Registration Certificate), or insurance",
        example: DocumentTypeEnum.DL
    })
    @IsOptional()
    @IsEnum(DocumentTypeEnum, { message: 'Title must be one of: DL, pollution, RC, insurance' })
    title?: DocumentTypeEnum;

    @ApiProperty({ required: false })
    @IsOptional()
    driverId?: string;

    @IsOptional()
    @ApiProperty({ required: false, type: 'string', format: 'binary', description: "Single image for the document" })
    image?: Express.Multer.File;
}

export class DocumentTypePaginationDto{

    @ApiProperty({ required: false,default:1 })
    pageNumber: number;
  
    @ApiProperty({ required: false,default:10 })
    pageSize: number;
  
    @ApiProperty({ required: false })
    search: string;
    
    }
