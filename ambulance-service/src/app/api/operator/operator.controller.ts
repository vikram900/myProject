import { Controller, Get, Req, Headers, Post, Body, Patch, UseGuards, Param, Delete, HttpStatus, HttpCode, Put,UseInterceptors,UploadedFile, UploadedFiles} from '@nestjs/common';
import { ApiConsumes, ApiBody, ApiTags, ApiHeader } from '@nestjs/swagger';
import { OperatorService } from './operator.service';
import { CreateOperatorDto,UpdateOperatorDto,LoginDto } from './dto';
import { FileInterceptor, FileFieldsInterceptor, AnyFilesInterceptor } from '@nestjs/platform-express';
import { FileUploadService } from '@app/common';
import { memoryStorage } from 'multer';
import { AuthService } from '../auth/auth.service';
import { JwtAuthGuard } from 'src/app/helpers/graurds/auth.gaurd';

@ApiTags('operator')
@Controller('operator')
export class OperatorController {
constructor(
  private readonly operatorService:OperatorService,
  private readonly fileUploadService:FileUploadService,
  private readonly authService:AuthService

){}

@Post('/signup')
@UseInterceptors(AnyFilesInterceptor({
  storage: memoryStorage(), 
  limits: { fileSize: 5 * 1024 * 1024 }, 
})) 
@ApiConsumes('multipart/form-data') 
@ApiBody({
    description: 'User Signup with profile, cover, and icon images',
    schema: {
      type: 'object',
      properties: {
        firstName: { type: 'string' },
        lastName: { type: 'string' },
        email: { type: 'string' },
        password: { type: 'string' },
        phoneNumber: { type: 'string' },
        role: { type: 'string', default: 'INDIVIDUAL' },
        status: { type: 'string', default: 'ACTIVE' },
        profilePic: { type: 'string', format: 'binary' },
        coverImage: { type: 'string', format: 'binary' },
        icon: { type: 'string', format: 'binary' },
        agency_name: { type: 'string' },
        address: { type: 'string' },
        lat: { type: 'number' },
        long: { type: 'number' },
        about: { type: 'string' },
        helpline_no: { type: 'string' },
        whatsapp_no: { type: 'string' },
        city: { type: 'string' },
        state: { type: 'string' },
        pin: { type: 'string' },
        banking: {
          type: 'object',
          properties: {
            account_number: { type: 'string' },
            account_holder: { type: 'string' },
            ifsc: { type: 'string' },
            bank: { type: 'string' }
          }
        },
        offices: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              city: { type: 'string' },
              state: { type: 'string' },
              address: { type: 'string' },
              lat: { type: 'number' },
              long: { type: 'number' },
              phone: { type: 'string' },
              contact_person: { type: 'string' },
              title: { type: 'string' }
            }
          }
        },
        website: { type: 'string' },
        facebook: { type: 'string' },
        instagram: { type: 'string' },
        linkedin: { type: 'string' }
      },
      required: ['firstName', 'lastName', 'email', 'password', 'phoneNumber']
    }
})
@HttpCode(HttpStatus.CREATED)
async create(
    @UploadedFiles() files: Express.Multer.File[],
    @Body() model: CreateOperatorDto, 
) {
    try {
        return await this.operatorService.signUp(model, files);
    } catch (error) {
        throw error;
    }
}

    @Get('/get/:id')
    // @ApiHeader({
    //   name: 'x-access-token',
    //   required: true
    // })
    // @UseGuards(JwtAuthGuard)
    @HttpCode(HttpStatus.OK)
    async getById(@Param('id') id:string) {
      try {
        const data = await this.operatorService.getOne(id);
        return data
      } catch (error) {
        throw (error)
      }
  
    }
    @Get('/getlist')
    // @ApiHeader({
    //   name: 'x-access-token',
    //   required: true
    // })
    // @UseGuards(JwtAuthGuard)
    @HttpCode(HttpStatus.OK)
    async getList(){
      try {
        const data = await this.operatorService.getList()
        return {
          message:"Operator list get successfully",
          data:data
        }
      } catch (error) {
        throw (error)
      }
    }
    @Put("/update/:id")
    // @ApiHeader({
    //   name: 'x-access-token',
    //   required: true
    // })
    // @UseGuards(JwtAuthGuard)
    @UseInterceptors(AnyFilesInterceptor({
        storage: memoryStorage(), 
        limits: { fileSize: 5 * 1024 * 1024 }, 
    }))
    @ApiConsumes('multipart/form-data')
    @ApiBody({
        description: 'Update Operator Profile - firstName, lastName, phoneNumber, and profilePic',
        schema: {
          type: 'object',
          properties: {
            firstName: { type: 'string' },
            lastName: { type: 'string' },
            phoneNumber: { type: 'string' },
            profilePic: { type: 'string', format: 'binary' }
          }
        }
    })
    @HttpCode(HttpStatus.OK)
    async update(
        @Param('id') id: string, 
        @Body() body?: any,
        @UploadedFiles() files?: Express.Multer.File[]
    ) { 
        try {
            // Convert empty strings to undefined to preserve existing values
            const parsedBody: UpdateOperatorDto = { ...body };
            Object.keys(parsedBody).forEach(key => {
                if (parsedBody[key] === '' || parsedBody[key] === null) {
                    parsedBody[key] = undefined;
                }
            });
            
            const data = await this.operatorService.updateOperator(id, parsedBody, files);
            return {
                status: "ok",
                message: "Operator updated successfully",
                data: data
            };
        } catch (error) {
            // Return proper error response
            const errorMessage = error?.message || error?.response?.message || 'Internal server error';
            const statusCode = error?.status || error?.statusCode || 500;
            
            throw {
                statusCode: statusCode,
                message: errorMessage,
                error: error?.name || 'Error'
            };
        }
    }



    @Post("/login")
    @HttpCode(HttpStatus.OK)
    async login(@Body() model:LoginDto){
   try {
    const data  = await this.operatorService.Login(model);
    return data
   } catch (error) {
    throw (error)
   }
    }
   
}

