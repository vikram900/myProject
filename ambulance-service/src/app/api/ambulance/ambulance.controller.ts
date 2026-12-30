import { UseGuards,Controller,BadRequestException,ValidationPipe,Get,Post,Body,Header,HttpCode,HttpStatus,Param,Query,Put,UseInterceptors,UploadedFiles,UploadedFile,Req,Delete} from '@nestjs/common';
import { CreateAmbulanceDto ,paginatedDataDto,UpdateAmbulanceDto,} from './dto';
import { AmbulanceService } from './ambulance.service';
import { ApiTags,ApiConsumes,ApiBody,ApiHeader,ApiOperation,ApiParam } from '@nestjs/swagger';
import { FileInterceptor, FilesInterceptor } from '@nestjs/platform-express';
import { memoryStorage } from 'multer';
import { JwtAuthGuard } from 'src/app/helpers/graurds/auth.gaurd';
import { AppKeyGuard } from 'src/app/helpers/graurds/appkey.guard';

@ApiTags('ambulance')
@Controller('ambulance')
// @ApiHeader({name:"x-app-key",required:true})
export class AmbulanceController {
constructor(private ambulanceService:AmbulanceService, 
){}

@Post('/add')
// @ApiHeader({
//     name:'x-access-token',
//     required:true
// })
// @UseGuards(AppKeyGuard)
// @UseGuards(JwtAuthGuard)

@UseInterceptors(FilesInterceptor('gallery', 5, { 
    storage: memoryStorage(),
    limits: { fileSize: 5 * 1024 * 1024 }, 
}))
@ApiConsumes('multipart/form-data') 

@ApiBody({
    description: '',
    type: CreateAmbulanceDto
})
@HttpCode(HttpStatus.CREATED)
async addAmbulance(
    @Body() model: CreateAmbulanceDto,
    @UploadedFiles() files: Express.Multer.File[]
) {
    try {
        const data = await this.ambulanceService.createAmbulance(model, files);
        return data;
    } catch (error) {
        throw error;
    }
}
@Get("/getlist")
@ApiHeader({
    name:'x-access-token',
    required:true
})
@UseGuards(JwtAuthGuard)
@HttpCode(HttpStatus.OK)
async getAmbulanceList(@Query() query:paginatedDataDto, @Req() req: any){

    try {
        // Extract operatorId from token - required for filtering
        // The guard sets req.user with decoded token data
        // Token structure: { userId, operatorId, email, roleType, iat, exp }
        const user = req.user;
        
        if (!user) {
            throw new BadRequestException('User data not found in request. Please ensure token is valid.');
        }
        
        // Check both operatorId and userId from decoded token
        const operatorId = user.operatorId || user.userId;
        
        if (!operatorId) {
            throw new BadRequestException(`Operator ID not found in token. Available fields: ${Object.keys(user).join(', ')}`);
        }
        
        const data = await this.ambulanceService.AmbulanceList(query, operatorId)
      return data;
    } catch (error) {
      throw (error)  
    }
}

@Get('/getbyid/:id')
// @ApiHeader({
//     name:'x-access-token',
//     required:true
// })
// @UseGuards(JwtAuthGuard)
// @ApiHeader({
//     name:'x-access-token',
//     required:true
// })
// @UseGuards(JwtAuthGuard)
@HttpCode(HttpStatus.OK)
async getById(@Param('id') id:string){
    try {
        const data  = await this.ambulanceService.getAmbulanceById(id);
    return data ;
    } catch (error) {
        throw (error)
    }
    
}


@Get('/get/operator/ambulances/:id')
// @ApiHeader({
//     name:'x-access-token',
//     required:true
// })
// @UseGuards(JwtAuthGuard)
@ApiOperation({ summary: 'Get all ambulances for a specific operator' })
@ApiParam({ name: 'id', description: 'Operator ID' })
@HttpCode(HttpStatus.OK)
async getOperatorAmbulances(@Param('id') id: string) {
    try {
        const data = await this.ambulanceService.getAmbulances(id);
        return {
            success: true,
            message: 'Operator ambulances retrieved successfully',
            data
        };
    } catch (error) {
        throw error;
    }
}


@Put('/update/:ambulanceId')
    // @ApiHeader({
    //     name:'x-access-token',
    //     required:true
    // })
    // @UseGuards(JwtAuthGuard)
    @ApiConsumes('multipart/form-data')
    @ApiBody({
        description: 'Update ambulance details and images',
        type: UpdateAmbulanceDto
    })
    @UseInterceptors(FilesInterceptor('gallery', 5, { 
        storage: memoryStorage(),
        limits: { fileSize: 5 * 1024 * 1024 }, 
    }))
    @HttpCode(HttpStatus.OK)
    async updateAmbulance(
        @Param('ambulanceId') ambulanceId: string,
        @Body(new ValidationPipe({ transform: true })) model: UpdateAmbulanceDto,
        @UploadedFiles() files: Express.Multer.File[]
    ) {
        try {
            const data = await this.ambulanceService.updateAmbulance(ambulanceId, model, files);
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
    async deleteAmbulance(@Param('id') id: string) {
        try {
            const data = await this.ambulanceService.deleteAmbulance(id);
            return data;
        } catch (error) {
            throw error;
        }
    }

}
