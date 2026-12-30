import { Controller, Post, UploadedFile, UseInterceptors, Body, Get, Param, UploadedFiles, Patch, Delete, HttpCode, HttpStatus, Query, Put } from '@nestjs/common';
import { FileInterceptor, FilesInterceptor } from '@nestjs/platform-express';
import { ProviderServiceGalleryService } from './provider-service-gallery.service';
import { CreateProviderServiceGalleryDto, paginatedDataDto, UpdateProviderServiceGalleryDto } from './dto';
import { memoryStorage } from 'multer';
import { ApiConsumes, ApiTags } from '@nestjs/swagger';

@Controller('provider-service-gallery')
export class ProviderServiceGalleryController {



        constructor(private readonly providerServiceGalleryService: ProviderServiceGalleryService) { }
    
        @Post('gallery')
        @ApiConsumes('multipart/form-data')
        @UseInterceptors(FileInterceptor('image_url', { storage: memoryStorage() }))
        async uploadFile(
            @UploadedFile() file: Express.Multer.File,
            @Body() body: CreateProviderServiceGalleryDto,
        ) {
            return this.providerServiceGalleryService.addGallery(file, body);
        }
    
        @Put("/update/:id")
        @ApiConsumes('multipart/form-data')
        @UseInterceptors(FileInterceptor('image_url', { storage: memoryStorage() }))
        @HttpCode(HttpStatus.OK)
        async Update(@UploadedFile() file: Express.Multer.File,@Body() model: UpdateProviderServiceGalleryDto, @Param('id') id: string) {
            try {
                const data = await this.providerServiceGalleryService.updateServiceGallery(file,id, model);
                return data;
            } catch (error) {
    
                throw (error)
            }
        }
    
        @Get('/getlist')
        @HttpCode(HttpStatus.OK)
        async getList(@Query() query: paginatedDataDto) {
            try {
                const data = await this.providerServiceGalleryService.getList(query)
                return {
                    message: "provider service gallery list get successfully",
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
                const data = await this.providerServiceGalleryService.getOne(id);
                return data
            } catch (error) {
                throw (error)
            }
        }
    
    }

