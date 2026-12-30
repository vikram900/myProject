import { ApiProperty } from "@nestjs/swagger";
import { IsString, IsArray, ArrayNotEmpty, IsOptional } from 'class-validator';

export class AddAmbulanceTypeDto{

   
    @ApiProperty()
    @IsString()
    title: string;
    
    
    

}



export class VehicleTypePaginationDto{

    // @ApiProperty({ required: false })
    // pageNumber: number;
  
    // @ApiProperty({ required: false })
    // pageSize: number;
  
    @ApiProperty({ required: false })
    search: string;
    
    }

export class UpdateVehicleDto{

    @ApiProperty()
    title:string;
    
    }




