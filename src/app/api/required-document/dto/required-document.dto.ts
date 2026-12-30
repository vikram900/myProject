import { ApiProperty } from '@nestjs/swagger';
import { IsBoolean, IsEnum, IsOptional, IsString } from 'class-validator';
import { DocumentFor } from 'src/app/schema';

export class AddRequiredDocumentDto {
    @ApiProperty({ example: 'Pollution Certificate' })
    @IsString()
    documentName: string;

    @ApiProperty({ required: false, default: false })
    @IsOptional()
    @IsBoolean()
    isMandatory?: boolean;

    @ApiProperty({
        required: false,
        default: false,
        description: 'If true, front + back images are required on upload (e.g. Aadhaar)',
    })
    @IsOptional()
    @IsBoolean()
    requiresBothSides?: boolean;

    @ApiProperty({ enum: DocumentFor, example: DocumentFor.AMBULANCE })
    @IsEnum(DocumentFor)
    documentFor: DocumentFor;
}

export class UpdateRequiredDocumentDto {
    @ApiProperty({ required: false })
    @IsOptional()
    @IsString()
    documentName?: string;

    @ApiProperty({ required: false })
    @IsOptional()
    @IsBoolean()
    isMandatory?: boolean;

    @ApiProperty({ required: false, enum: DocumentFor })
    @IsOptional()
    @IsEnum(DocumentFor)
    documentFor?: DocumentFor;

    @ApiProperty({ required: false })
    @IsOptional()
    @IsBoolean()
    requiresBothSides?: boolean;
}

export class RequiredDocumentListDto {
    @ApiProperty({ required: false, default: 1 })
    @IsOptional()
    pageNumber?: number;

    @ApiProperty({ required: false, default: 10 })
    @IsOptional()
    pageSize?: number;

    @ApiProperty({ required: false, enum: DocumentFor })
    @IsOptional()
    @IsEnum(DocumentFor)
    documentFor?: DocumentFor;

    @ApiProperty({ required: false, description: 'Filter by mandatory true/false' })
    @IsOptional()
    isMandatory?: boolean;
}
