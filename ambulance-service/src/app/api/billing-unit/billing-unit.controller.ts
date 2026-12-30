import { Body, Controller, Get, HttpCode, HttpStatus, Param, Post, Put, Query, Delete, NotFoundException, UseGuards } from '@nestjs/common';
import { BillingUnitService } from './billing-unit.service';
import { AddBillingUnitDto, UpdtaeBillingUnitDto,UnitPaginationDto } from './dto';
import { ApiTags, ApiHeader } from '@nestjs/swagger';
import { JwtAuthGuard } from 'src/app/helpers/graurds/auth.gaurd';


@ApiTags('billing-unit')
@Controller('billing-unit')
export class BillingUnitController {
    constructor(
        private readonly billingUnitService:BillingUnitService
    ){}


  @Post('/add')
    // @ApiHeader({
//     name: 'x-access-token',
//     required: true
// })
    // @UseGuards(JwtAuthGuard)
    @HttpCode(HttpStatus.CREATED)
    async add(@Body() model: AddBillingUnitDto) {
        const data = await this.billingUnitService.addBillingUnit(model)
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
        const data = await this.billingUnitService.getOne(id)
        return data;

    }
    @Get('/get/list')
    // @ApiHeader({
//     name: 'x-access-token',
//     required: true
// })
    // @UseGuards(JwtAuthGuard)
    @HttpCode(HttpStatus.OK)
    async getList(@Query() model: UnitPaginationDto) {
        const data = await this.billingUnitService.getList(model)
        return data;

    }

    @Put('/update/:id')
    // @ApiHeader({
//     name: 'x-access-token',
//     required: true
// })
    // @UseGuards(JwtAuthGuard)
    @HttpCode(HttpStatus.OK)
    async update( @Param('id') id: string, @Body()  model: UpdtaeBillingUnitDto) {
        const data = await this.billingUnitService.updateBillingUnit(id, model);
        return data;
    } 

    @Delete('/delete/:id')
    // @ApiHeader({
//     name: 'x-access-token',
//     required: true
// })
    // @UseGuards(JwtAuthGuard)
    @HttpCode(HttpStatus.OK)
    async deleteFea(@Param('id') id: string) {
        const data = await this.billingUnitService.removedata(id);

        return { message: ' Deleted successfully' };
    }


}
