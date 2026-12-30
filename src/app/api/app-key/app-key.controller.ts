import { Body, Controller, Get, HttpCode, HttpStatus, Param, Post, Put, Query, Delete, NotFoundException, Headers, UseGuards } from '@nestjs/common';
import { AppKeyService } from './app-key.service';
import { AddAppKeyDto, ApiKeyPaginationDto,updateAppKeyStatusDto } from './dto';
import { ApiTags ,ApiHeader} from '@nestjs/swagger';
import { MasterKeyGuard } from 'src/app/helpers/graurds/masterkey.guard';

@ApiTags('app-key')
@Controller('app-key')
// @ApiHeader({
//     name:'x-master-key',
//     required:true
// })

export class AppKeyController {
  constructor(
    private readonly appKeyService: AppKeyService
  ) { }

  @Post('/add')
  @HttpCode(HttpStatus.CREATED)
  // @UseGuards(JwtAuthGuard)
  async add(

  ) {
    const data = await this.appKeyService.addAppKey();
    return data;
  }

  @Get('/get/list')
  @HttpCode(HttpStatus.OK)
  // @UseGuards(JwtAuthGuard)
  async getList(
    @Query() model: ApiKeyPaginationDto
  ) {
    const data = await this.appKeyService.getList(model);
    return data;
  }


  @Delete('/delete/appkey/:appkeyid')
  @HttpCode(HttpStatus.OK)
  // @UseGuards(JwtAuthGuard)
  async deleteAppKey( @Param('appkeyid') id: string) {

    try {
      const data = await this.appKeyService.deleteAppKey(id)
      return data;
    } catch (error) {
      throw (error)
    }

  }

   @Put('/update/:id')
      @HttpCode(HttpStatus.OK)
      // @UseGuards(JwtAuthGuard)
      async update( @Param('id') id: string, @Body()  model:updateAppKeyStatusDto ) {
          const data = await this.appKeyService.updateStatus(id, model);
          return data;
      } 
}
