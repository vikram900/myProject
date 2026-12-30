import { Controller, Get, Req,Query, Headers, Post, Body, Patch, UseGuards, Param, Delete, HttpStatus, HttpCode, Put,UseInterceptors,UploadedFile, Header} from '@nestjs/common';
import { ApiConsumes, ApiBody, ApiTags, ApiHeader } from '@nestjs/swagger';
import { CityService } from './city.service';
import { CityGetListDto } from './dto';
import { JwtAuthGuard } from 'src/app/helpers/graurds/auth.gaurd';

@ApiTags('city')
@Controller('city')
export class CityController {
    constructor(
        private readonly cityService:CityService
    ){}

    @Get("/getlist")
    // @ApiHeader({
//     name: 'x-access-token',
//     required: true
// })
    // @UseGuards(JwtAuthGuard)
    @HttpCode(HttpStatus.OK)
    async getCityList(@Query() query:CityGetListDto){
    
        try {
            const data = await this.cityService.cityList(query)
          return data;
        } catch (error) {
          throw (error)  
        }
    }
}
