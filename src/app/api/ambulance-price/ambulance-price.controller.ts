import { UseGuards, Controller, BadRequestException, HttpException, Get, Post, Body, Header, HttpCode, HttpStatus, Param, Query, Put, Delete } from '@nestjs/common';
import { AmbulancePriceService } from './ambulance-price.service';
import { ApiTags, ApiOperation, ApiResponse, ApiHeader } from '@nestjs/swagger';
import { AddAmbulancePriceDto, PaginationDto, } from './dto';
import { JwtAuthGuard } from 'src/app/helpers/graurds/auth.gaurd';

@ApiTags('ambulance-price')
@Controller('ambulance-price')
export class AmbulancePriceController {
    constructor(
        private readonly ambulancePriceService: AmbulancePriceService
    ) { }

    @Post('/add')
    // @ApiHeader({
//     name: 'x-access-token',
//     required: true
// })
    // @UseGuards(JwtAuthGuard)
    @HttpCode(HttpStatus.CREATED)
    @ApiResponse({ status: 201, description: 'Ambulance price created successfully' })
    @ApiResponse({ status: 409, description: 'Price already exists for this ambulance and shift' })
    
    async addAmbulancePrice(@Body() model: AddAmbulancePriceDto) {
        try {
            const data = await this.ambulancePriceService.ambulancePrice(model);
            return data;
        } catch (error) {
            throw error;
        }
    }

  

}
