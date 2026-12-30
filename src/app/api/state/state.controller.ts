import { Controller, Get, Req,Query, Headers, Post, Body, Patch, UseGuards, Param, Delete, HttpStatus, HttpCode, Put,UseInterceptors,UploadedFile, Header} from '@nestjs/common';
import { ApiConsumes, ApiBody, ApiTags, ApiHeader } from '@nestjs/swagger';
import { StateService } from './state.service';
import { stateListQueryDto } from './dto';
import { JwtAuthGuard } from 'src/app/helpers/graurds/auth.gaurd';
@ApiTags('state')
@Controller('state')
export class StateController {

constructor(
        private readonly stateService:StateService
    ){}

@Get("/getlist")
// @ApiHeader({
//     name:'x-access-token',
//     required:true
// })
// @UseGuards(JwtAuthGuard)
@HttpCode(HttpStatus.OK)
async getStateList(@Query() query:stateListQueryDto){

    try {
        const data = await this.stateService.stateList(query)
      return data;
    } catch (error) {
      throw (error)  
    }
}

}
