import { Body, Controller, Get, HttpCode, HttpStatus, Param, Post, Put, Query, Delete, NotFoundException, UseGuards } from '@nestjs/common';
import { AmbulanceFeatureService } from './ambulance-feature.service';
import { addAmbulanceFeatureBulkDto, addAmbulanceFeatureListDto, updateAmbulanceFeatureListDto, paginatedFeatureDto } from './dto';
import { ApiTags, ApiHeader } from '@nestjs/swagger';
import { JwtAuthGuard } from 'src/app/helpers/graurds/auth.gaurd';

@ApiTags('feature-list')
@Controller('feature')
export class AmbulanceFeatureController {
    constructor(
        private readonly ambulanceFeatureService: AmbulanceFeatureService
    ) { }

    @Post('/add')
    // @ApiHeader({
//     name: 'x-access-token',
//     required: true
// })
    // @UseGuards(JwtAuthGuard)
    @HttpCode(HttpStatus.CREATED)
    async addFeature(@Body() model: addAmbulanceFeatureListDto) {
        const data = await this.ambulanceFeatureService.addAmbulanceFeature(model)
        return data;

    }

    @Post('/bulk-add')
    @HttpCode(HttpStatus.CREATED)
    async addFeatureBulk(@Body() model: addAmbulanceFeatureBulkDto) {
        const data = await this.ambulanceFeatureService.addAmbulanceFeatureBulk(model);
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
        const data = await this.ambulanceFeatureService.getOne(id)
        return data;

    }
    
    @Get('/getfeature/list')
    // @ApiHeader({
//     name: 'x-access-token',
//     required: true
// })
    // @UseGuards(JwtAuthGuard)
    @HttpCode(HttpStatus.OK)
    async getList(@Query() model: paginatedFeatureDto) {
        const data = await this.ambulanceFeatureService.getList(model)
        return data;

    }

    @Put('/update/:id')
    // @ApiHeader({
//     name: 'x-access-token',
//     required: true
// })
    // @UseGuards(JwtAuthGuard)
    @HttpCode(HttpStatus.OK)
    async update( @Param('id') id: string, @Body()  model: updateAmbulanceFeatureListDto) {
        const data = await this.ambulanceFeatureService.updateFeature(id, model);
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
        const data = await this.ambulanceFeatureService.removedata(id);
        return data;
    }

}
