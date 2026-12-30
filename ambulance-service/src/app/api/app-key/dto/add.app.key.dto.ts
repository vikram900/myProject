import { ApiProperty } from "@nestjs/swagger";
import { IsArray } from "class-validator";

export class AddAppKeyDto{

@ApiProperty()
masterPassword:string;

}
export class ApiKeyPaginationDto{

    @ApiProperty({ required: false })
    pageNumber: number;
  
    @ApiProperty({ required: false })
    pageSize: number;
  
    @ApiProperty({ required: false })
    search: string;
    
    }

    export class updateAppKeyStatusDto{

        @ApiProperty()
        isActive:boolean;
        
        }
