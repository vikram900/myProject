import { Body, Controller, Get, HttpCode, HttpStatus, Param, Post, Put, Query, Delete, NotFoundException } from '@nestjs/common';
import { AddambulanceFeatureService } from './addambulance-feature.service';
import { ApiTags,ApiHeader } from '@nestjs/swagger';
import { AddAmbulanceFeatureDto } from './dto';

@ApiTags('addambulance-feature')
@Controller('addambulance-feature')


export class AddambulanceFeatureController {
  constructor(
    private readonly addAmbulanceFeatureService: AddambulanceFeatureService
  ) { }

  @Post('/add')
  @HttpCode(HttpStatus.CREATED)
  async addAmbulanceFeature(@Body() model: AddAmbulanceFeatureDto) {
    const data = await this.addAmbulanceFeatureService.addFeatureToAmbulance(model)
    return data;
  }

@Get("ambulancefeature/getby/:id")
@HttpCode(HttpStatus.OK)
async   getAmbulanceFeature(@Param('id') id:string){
const data = await this.addAmbulanceFeatureService.getOne(id);
return data

}

@Get("ambulancefeature/list/:ambulanceId")
@HttpCode(HttpStatus.OK)
async getAmbulanceFeaturesByAmbulanceId(@Param('ambulanceId') ambulanceId: string) {
  const data = await this.addAmbulanceFeatureService.getByAmbulanceId(ambulanceId);
  return data;
}

@Delete("ambulancefeature/delete/:id")
@HttpCode(HttpStatus.OK)
async deleteAmbulanceFeature(@Param('id') id: string) {
  const data = await this.addAmbulanceFeatureService.removeFeatureMapping(id);
  return data;
}

@Put("ambulancefeature/update/:ambulanceId")
@HttpCode(HttpStatus.OK)
async updateAmbulanceFeatures(
  @Param('ambulanceId') ambulanceId: string,
  @Body() model: AddAmbulanceFeatureDto,
) {
  const data = await this.addAmbulanceFeatureService.updateFeaturesForAmbulance(ambulanceId, model);
  return data;
}

}

