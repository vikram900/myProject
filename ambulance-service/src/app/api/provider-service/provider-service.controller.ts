import { Controller, Post, UploadedFile, UseInterceptors, Body, Get, Param, UploadedFiles, Patch, Delete, HttpCode, HttpStatus, Query, Put } from '@nestjs/common';
import { FileInterceptor, FilesInterceptor } from '@nestjs/platform-express';
import { ProviderServiceService } from './provider-service.service';
import { CreateProviderServiceDto, CreateServiceGuideDto, paginatedDataDto, UpdateProviderServiceDto } from './dto';
import { memoryStorage } from 'multer';
import { ApiConsumes, ApiTags } from '@nestjs/swagger';
@ApiTags('provider-service')
@Controller('provider-service')
export class ProviderServiceController {


    constructor(private readonly providerServiceService: ProviderServiceService) { }

    @Post('provider-services')
    @ApiConsumes('multipart/form-data')
    @UseInterceptors(FileInterceptor('thumbnail', { storage: memoryStorage() }))
    async uploadFile(
        @UploadedFile() file: Express.Multer.File,
        @Body() body: CreateProviderServiceDto,
    ) {
        return this.providerServiceService.addProviderService(file, body);
    }

    @Put("/update/:id")
    @ApiConsumes('multipart/form-data')
    @UseInterceptors(FileInterceptor('thumbnail', { storage: memoryStorage() }))
    @HttpCode(HttpStatus.OK)
    async Update(@UploadedFile() file: Express.Multer.File,@Body() model: UpdateProviderServiceDto, @Param('id') id: string) {
        try {
            const data = await this.providerServiceService.updateProviderService(file,id, model);
            return data;
        } catch (error) {

            throw (error)
        }
    }

    @Get('/getlist')
    @HttpCode(HttpStatus.OK)
    async getList(@Query() query: paginatedDataDto) {
        try {
            const data = await this.providerServiceService.getList(query)
            return {
                message: "provider service list get successfully",
                data: data
            }
        } catch (error) {
            throw (error)
        }
    }

    @Get('/get/:id')
    @HttpCode(HttpStatus.OK)
    async getById(@Param('id') id: string) {
        try {
            const data = await this.providerServiceService.getOne(id);
            return data
        } catch (error) {
            throw (error)
        }
    }

    
    @Post('provider-services/guide')
    @ApiConsumes('multipart/form-data')
    @UseInterceptors(FileInterceptor('resource_url', { storage: memoryStorage() }))
    async addServiceGuide(
        @UploadedFile() file: Express.Multer.File,
        @Body() body: CreateServiceGuideDto,
    ) {
        return this.providerServiceService.addServiceGuide(file, body);
    }

    @Get('guides')
    @HttpCode(HttpStatus.OK)
    async getListGuide(@Query() query: paginatedDataDto) {
        try {
            const data = await this.providerServiceService.getListGuide(query)
            return {
                message: " service guide list get successfully",
                data: data
            }
        } catch (error) {
            throw (error)
        }
    }
    @Delete('guide/:id')
    @HttpCode(HttpStatus.OK)
    async deleteMedicalProvider(@Param('id') id: string) {
      return await this.providerServiceService.deleteServiceGuide(id);
    }
    

}
