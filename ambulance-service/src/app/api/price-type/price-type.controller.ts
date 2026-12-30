import { Body, Controller, Get, HttpCode, HttpStatus, Param, Post, Put, Query, Delete, NotFoundException, UseGuards } from '@nestjs/common';
import { PriceTypeService } from './price-type.service';
import { ApiTags, ApiHeader } from '@nestjs/swagger';
import { AddPriceTypeDto,UpdatePriceTypeDto,PriceTypePaginationDto } from './dto';
import { priceType,priceTypeSchema } from 'src/app/schema';
import { JwtAuthGuard } from 'src/app/helpers/graurds/auth.gaurd';

@ApiTags('price-type')
@Controller('price-type')
export class PriceTypeController {
    constructor(
        private readonly priceTypeService:PriceTypeService
    ){}


      @Post('/add')
        // @ApiHeader({
//     name: 'x-access-token',
//     required: true
// })
        // @UseGuards(JwtAuthGuard)
        @HttpCode(HttpStatus.CREATED)
        async add(@Body() model: AddPriceTypeDto) {
            const data = await this.priceTypeService.addPriceType(model)
            return data;
    
        }
    
        @Get('/getby/:id')
        // @ApiHeader({
//     name: 'x-access-token',
//     required: true
// })
        // @UseGuards(JwtAuthGuard)
        @HttpCode(HttpStatus.OK)
        async getOne(@Param('id') id: string) {
            const data = await this.priceTypeService.getOne(id)
            return data;
    
        }
        @Get('/get/list')
        // @ApiHeader({
//     name: 'x-access-token',
//     required: true
// })
        // @UseGuards(JwtAuthGuard)
        @HttpCode(HttpStatus.OK)
        async getList(@Query() model: PriceTypePaginationDto) {
            const data = await this.priceTypeService.getList(model)
            return data;
    
        }
    
        @Put('/update/:id')
        // @ApiHeader({
//     name: 'x-access-token',
//     required: true
// })
        // @UseGuards(JwtAuthGuard)
        @HttpCode(HttpStatus.OK)
        async update( @Param('id') id: string, @Body()  model: UpdatePriceTypeDto) {
            const data = await this.priceTypeService.updatePriceType(id, model);
            return data;
        } a
    
        @Delete('/delete/:id')
        // @ApiHeader({
//     name: 'x-access-token',
//     required: true
// })
        // @UseGuards(JwtAuthGuard)
        @HttpCode(HttpStatus.OK)
        async deleteFea(@Param('id') id: string) {
            const data = await this.priceTypeService.removedata(id);
    
            return { message: ' Deleted successfully' };
        }
    

}
