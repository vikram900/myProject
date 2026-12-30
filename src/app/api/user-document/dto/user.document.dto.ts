
import { ApiProperty } from "@nestjs/swagger";
import { IsArray, IsString, IsEnum, IsOptional } from "class-validator";

export enum userDocumentStatus {
    PENDING = "pending",
    ACCEPTED = "accepted",
    REJECTED = 'rejected'
}
export class AddUserDocumentDto {


    @IsOptional()
    @ApiProperty()
    documentTypeId: string

    @IsOptional()
    @ApiProperty()
    driverId: string;
    @IsOptional()
    @ApiProperty({ format: 'binary' })
    frontSide: string;
    @IsOptional()
    @ApiProperty({ format: 'binary' })
    backSide: string


    // @ApiProperty({default:"PENDING"})
    // status: string;
}

export class UserDocumentStatusDto {

    @ApiProperty({ })
    status: string;
}

export class UserDocumentPaginationDto{

    @ApiProperty({ required: false,default:1 })
    pageNumber: number;
  
    @ApiProperty({ required: false,default:10 })
    pageSize: number;
  
    @ApiProperty({ required: false })
    search: string;
    
    }




