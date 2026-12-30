import { UseGuards,Controller,BadRequestException,ValidationPipe,Get,Post,Body,Header,HttpCode,HttpStatus,Param,Query,Put,UseInterceptors,UploadedFiles,UploadedFile} from '@nestjs/common';
import { AddUserDocumentDto,UserDocumentStatusDto,UserDocumentPaginationDto} from './dto';
import { ApiTags,ApiConsumes,ApiBody,ApiHeader } from '@nestjs/swagger';
import { FileInterceptor, FilesInterceptor ,FileFieldsInterceptor} from '@nestjs/platform-express';
import { memoryStorage } from 'multer';
import { JwtAuthGuard } from 'src/app/helpers/graurds/auth.gaurd';
import { UserDocumentService } from './user-document.service';

@ApiTags('user-document')
@Controller('user-document')
export class UserDocumentController {
    constructor(
        private readonly userDocumentService:UserDocumentService
    ){}

    @Post('/add')
// @ApiHeader({
//     name:'x-access-token',
//     required:true
// })
// @UseGuards(JwtAuthGuard)
@UseInterceptors(FileFieldsInterceptor([
    { name: 'frontSide', maxCount: 1 },
    { name: 'backSide', maxCount: 1 }
], { storage: memoryStorage() }))
@ApiConsumes('multipart/form-data') 
@ApiBody({ description: 'Create user document with front and back images', type: AddUserDocumentDto })
@HttpCode(HttpStatus.CREATED)
async addDocumentType(
    @Body() model: AddUserDocumentDto,
    @UploadedFiles() files: { frontSide?: Express.Multer.File[], backSide?: Express.Multer.File[] }
) {
    try {
        const data = await this.userDocumentService.createUserDocument(model, files);
        return data;
    } catch (error) {
        throw error;
    }
}

@Put('/update/status/:id')
@HttpCode(HttpStatus.OK)
// @ApiHeader({
//     name:'x-access-token',
//     required:true
// })
// @UseGuards(JwtAuthGuard)
async updateUserDocumentStatus(
    @Param('id') id: string, 
        @Body() model?: UserDocumentStatusDto,
){
    try {
        const data = await this.userDocumentService.updateUserDocumentStatus(id, model);
        return data;
    } catch (error) {
        throw (error);
    }

    
}

  @Get('/get/list')
        @HttpCode(HttpStatus.OK)
        async getList(@Query() model: UserDocumentPaginationDto) {
            const data = await this.userDocumentService.getList(model)
            return data;
    
        }
        @Get('/getby/:id')
        @HttpCode(HttpStatus.OK)
        async getOne(@Param('id') id: string) {
            const data = await this.userDocumentService.getOne(id)
            return data;
    
        }


}
