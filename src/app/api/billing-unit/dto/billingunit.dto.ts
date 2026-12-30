import { ApiProperty } from "@nestjs/swagger";
import { IsArray } from "class-validator";

export class AddBillingUnitDto{

@ApiProperty()
title:string;

}

export class UnitPaginationDto{

    @ApiProperty({ required: false })
    pageNumber: number;
  
    @ApiProperty({ required: false })
    pageSize: number;
  
    @ApiProperty({ required: false })
    search: string;
    
    }

export class UpdtaeBillingUnitDto{

    @ApiProperty()
    title:string;
    
    }