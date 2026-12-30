import { Body, Controller, Get, HttpCode, HttpStatus, Param, Post, Put, Query, Delete, NotFoundException, UseGuards } from '@nestjs/common';
import { AmbulanceTypeService } from './ambulance-type.service';
import { AddAmbulanceTypeDto,VehicleTypePaginationDto, UpdateVehicleDto} from './dto';
import { ApiTags, ApiHeader } from '@nestjs/swagger';
import { JwtAuthGuard } from 'src/app/helpers/graurds/auth.gaurd';

@ApiTags('ambulance-type')
@Controller('ambulance-type')
export class AmbulanceTypeController {
    constructor(private readonly ambulanceTypeService:AmbulanceTypeService ){}

@Post('/add')
    // @ApiHeader({
//     name: 'x-access-token',
//     required: true
// })
    // @UseGuards(JwtAuthGuard)
    @HttpCode(HttpStatus.CREATED)
    async add(@Body() model: AddAmbulanceTypeDto) {
        const data = await this.ambulanceTypeService.addAmbulanceType(model)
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
            const data = await this.ambulanceTypeService.getOne(id)
            return data;
    
        }
        @Get('/get/list')
        // @ApiHeader({
//     name: 'x-access-token',
//     required: true
// })
        // @UseGuards(JwtAuthGuard)
        @HttpCode(HttpStatus.OK)
        async getList(@Query() model: VehicleTypePaginationDto) {
            const data = await this.ambulanceTypeService.getList(model)
            return data;
    
        }
    
        @Put('/update/:id')
        // @ApiHeader({
//     name: 'x-access-token',
//     required: true
// })
        // @UseGuards(JwtAuthGuard)
        @HttpCode(HttpStatus.OK)
        async update( @Param('id') id: string, @Body()  model: UpdateVehicleDto) {
            const data = await this.ambulanceTypeService.updateAmbulanceType(id, model);
            return data;
        } 

}
