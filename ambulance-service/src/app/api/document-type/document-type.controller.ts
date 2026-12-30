import { UseGuards,Controller,BadRequestException,ValidationPipe,Get,Post,Body,Header,HttpCode,HttpStatus,Param,Query,Put,Delete,UseInterceptors,UploadedFiles,UploadedFile} from '@nestjs/common';
import { CreateDocumentTypeDto,DocumentTypePaginationDto, BulkCreateDocumentTypeDto, UpdateDocumentTypeDto} from './dto';
import { DocumentTypeService } from './document-type.service';
import { ApiTags,ApiConsumes,ApiBody,ApiHeader } from '@nestjs/swagger';
import { FileInterceptor, FilesInterceptor, FileFieldsInterceptor, AnyFilesInterceptor } from '@nestjs/platform-express';
import { memoryStorage } from 'multer';
import { JwtAuthGuard } from 'src/app/helpers/graurds/auth.gaurd';

@ApiTags('document-type')
@Controller('document-type')
export class DocumentTypeController {
    constructor(
        private readonly documentTypeService:DocumentTypeService
    ){}

//     @Post('/add')
//     // @ApiHeader({
// //     name: 'x-access-token',
// //     required: true
// // })
//     // @UseGuards(JwtAuthGuard)
//     @UseInterceptors(FilesInterceptor('gallery', 2, { 
//         storage: memoryStorage(),
//         limits: { fileSize: 5 * 1024 * 1024 }, 
//     }))
//     @ApiConsumes('multipart/form-data') 
//     @ApiBody({ description: 'Create document type with images', type: CreateDocumentTypeDto })
//     @HttpCode(HttpStatus.CREATED)
//     async addDocumentType(
//         @Body() model: CreateDocumentTypeDto,
//         @UploadedFiles() files: Express.Multer.File[]
//     ) {
//         try {
//             const data = await this.documentTypeService.createDocumentType(model, files);
//             return data;
//         } catch (error) {
//             throw error;
//         }
//     }

    @Post('/add-document')
    // @ApiHeader({
//     name: 'x-access-token',
//     required: true
// })
    // @UseGuards(JwtAuthGuard)
    @UseInterceptors(AnyFilesInterceptor({ 
        storage: memoryStorage(),
        limits: { fileSize: 5 * 1024 * 1024 }
    }))
    @ApiConsumes('multipart/form-data') 
    @ApiBody({ description: 'Create multiple document types at once. Each document type can have a single image', type: BulkCreateDocumentTypeDto })
    @HttpCode(HttpStatus.CREATED)
    async bulkAddDocumentTypes(
        @Body() model: BulkCreateDocumentTypeDto,
        @UploadedFiles() allFiles: Express.Multer.File[]
    ) {
        try {
            // Extract files by fieldname
            const files: { 
                dlImage?: Express.Multer.File[],
                rcImage?: Express.Multer.File[],
                insuranceImage?: Express.Multer.File[],
                pollutionCertificateImage?: Express.Multer.File[]
            } = {};
            
            if (allFiles && allFiles.length > 0) {
                allFiles.forEach(file => {
                    const fieldname = file.fieldname;
                    if (fieldname === 'dlImage' || fieldname === 'rcImage' || 
                        fieldname === 'insuranceImage' || fieldname === 'pollutionCertificateImage') {
                        if (!files[fieldname]) {
                            files[fieldname] = [];
                        }
                        files[fieldname].push(file);
                    }
                });
            }
            
            const data = await this.documentTypeService.bulkCreateDocumentTypes(model, files);
            return data;
        } catch (error) {
            throw error;
        }
    }


    @Get('/get/list')
    @HttpCode(HttpStatus.OK)
    async getList(@Query() model: DocumentTypePaginationDto) {
        try {
            const data = await this.documentTypeService.getList(model);
            return data;
        } catch (error) {
            throw error;
        }
    }

    @Get('/get/:id')
    @HttpCode(HttpStatus.OK)
    async getOne(@Param('id') id: string) {
        try {
            const data = await this.documentTypeService.getOne(id);
            return data;
        } catch (error) {
            throw error;
        }
    }

    @Put('/update/:id')
    // @ApiHeader({
    //     name: 'x-access-token',
    //     required: true
    // })
    // @UseGuards(JwtAuthGuard)
    @UseInterceptors(FileInterceptor('image', { 
        storage: memoryStorage(),
        limits: { fileSize: 5 * 1024 * 1024 }, 
    }))
    @ApiConsumes('multipart/form-data') 
    @ApiBody({ description: 'Update document type with single image', type: UpdateDocumentTypeDto })
    @HttpCode(HttpStatus.OK)
    async updateDocumentType(
        @Param('id') id: string,
        @Body() model: UpdateDocumentTypeDto,
        @UploadedFile() file?: Express.Multer.File
    ) {
        try {
            const data = await this.documentTypeService.updateDocumentType(id, model, file);
            return data;
        } catch (error) {
            throw error;
        }
    }

    @Delete('/delete/:id')
    // @ApiHeader({
    //     name: 'x-access-token',
    //     required: true
    // })
    // @UseGuards(JwtAuthGuard)
    @HttpCode(HttpStatus.OK)
    async deleteDocumentType(@Param('id') id: string) {
        try {
            const data = await this.documentTypeService.deleteDocumentType(id);
            return data;
        } catch (error) {
            throw error;
        }
    }

}
