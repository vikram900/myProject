import { Controller, Get, Req,Query, Headers, Post, Body, Patch, UseGuards, Param, Delete, HttpStatus, HttpCode, Put,UseInterceptors,UploadedFile, Header} from '@nestjs/common';
import { ApiConsumes, ApiBody, ApiTags, ApiHeader } from '@nestjs/swagger';
import { CountryService } from './country.service';
import { CountryListQueryDto } from './dto';
import { JwtAuthGuard } from 'src/app/helpers/graurds/auth.gaurd';

@ApiTags('country')
@Controller('country')
export class CountryController {
    constructor(
        private readonly countryService:CountryService
    ){}

@Get("/getlist")
// @ApiHeader({
//     name:'x-access-token',
//     required:true
// })
// @UseGuards(JwtAuthGuard)
@HttpCode(HttpStatus.OK)
async getCountryList(@Query() query:CountryListQueryDto){

    try {
        const data = await this.countryService.countryList(query)
      return data;
    } catch (error) {
      throw (error)  
    }
}


}
