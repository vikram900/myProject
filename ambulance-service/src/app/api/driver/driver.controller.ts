import { Controller, Get, Req,Query, Headers, Post, Body, Patch, UseGuards, Param, Delete, HttpStatus, HttpCode, Put,UseInterceptors,UploadedFile, UploadedFiles, Header, BadRequestException} from '@nestjs/common';
import { ApiConsumes, ApiBody, ApiTags, ApiHeader, ApiOperation } from '@nestjs/swagger';
import { DriverService } from './driver.service';
import { AddDriverDto ,paginatedDriverDto,UpdateDriverDto, UpdateDriverDutyStatusDto} from './dto';
import { FileInterceptor, AnyFilesInterceptor } from '@nestjs/platform-express';
import { memoryStorage } from 'multer';
import { FileUploadService } from '@app/common';
import { LoginDto } from '../operator/dto';
import { JwtAuthGuard } from 'src/app/helpers/graurds/auth.gaurd';
import { HEADERS } from '@app/common/constants/messages';


@ApiTags('driver')
@Controller('driver')
export class DriverController {
    constructor(private readonly driverService:DriverService,
    ){
    }
@Post('/add')
// @ApiHeader({
//     name:'x-access-token',
//     required:true
// })
// @UseGuards(JwtAuthGuard)
@UseInterceptors(AnyFilesInterceptor({
  storage: memoryStorage(), 
  limits: { fileSize: 5 * 1024 * 1024 }, 
})) 
@ApiConsumes('multipart/form-data') 
@ApiBody({
    description: 'Add Driver with optional profile picture',
    schema: {
      type: 'object',
      properties: {
        operatorId: { type: 'string' },
        firstName: { type: 'string' },
        lastName: { type: 'string' },
        email: { type: 'string' },
        phoneNumber: { type: 'string' },
        pin: { type: 'string' },
        gender: { type: 'string' },
        state: { type: 'string' },
        city: { type: 'string' },
        pinCode: { type: 'string' },
        address: { type: 'string' },
        status: { type: 'string', default: 'ACTIVE' },
        driverType: { type: 'string' },
        profilePic: { type: 'string', format: 'binary' },
      }
    }
})

@HttpCode(HttpStatus.CREATED)

async addDriver(@Body() model:AddDriverDto, @UploadedFiles() files: Express.Multer.File[]){
    try {   
        const profilePicFile = files?.find(f => f.fieldname === 'profilePic');
        const data  = await this.driverService.createDriver(model, profilePicFile);
        return data;
    } catch (error) {
      throw (error)  
    }
}

@Get('/get/:id')
// @ApiHeader({
//     name:'x-access-token',
//     required:true
// })
// @UseGuards(JwtAuthGuard)
@HttpCode(HttpStatus.OK)
// @ApiHeader({
//     name:'x-access-token',
//     required:true
// })
async getById(@Param('id') id:string,) {
  try {
    const data = await this.driverService.getOne(id);
    return data
  } catch (error) {
    throw (error)
  }

}

@Put("/update/:id")
// @ApiHeader({
//     name:'x-access-token',
//     required:true
// })
// @UseGuards(JwtAuthGuard)
@UseInterceptors(AnyFilesInterceptor({
    storage: memoryStorage(), 
    limits: { fileSize: 5 * 1024 * 1024 }, 
}))
@ApiConsumes('multipart/form-data')
@ApiBody({
    description: 'Update Driver Profile - firstName, lastName, email, phoneNumber, state, city, pinCode, address, and profilePic',
    schema: {
      type: 'object',
      properties: {
        operatorId: { type: 'string' },
        firstName: { type: 'string' },
        lastName: { type: 'string' },
        email: { type: 'string' },
        phoneNumber: { type: 'string' },
        state: { type: 'string' },
        city: { type: 'string' },
        pinCode: { type: 'string' },
        address: { type: 'string' },
        status: { type: 'string' },
        isOnDuty: { type: 'boolean' },
        profilePic: { type: 'string', format: 'binary' }
      }
    }
})
@HttpCode(HttpStatus.OK)
async updateDriver(
    @Param('id') id: string, 
    @Body() model?: UpdateDriverDto,  
    @UploadedFiles() files?: Express.Multer.File[]
) { 
    try {
        // Better file detection - case-insensitive
        const profilePicFile = files?.find(f => 
          f.fieldname?.toLowerCase() === 'profilepic' || 
          f.fieldname?.toLowerCase() === 'profile_pic'
        );
        const data = await this.driverService.updateDriver(id, model, profilePicFile, files);
        return {
            status: "ok",
            message: "Driver updated successfully",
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
    const data  = await this.driverService.Login(model);
    return data
   } catch (error) {
    throw (error)
   }
    }


    @Get('/getoperator/driver/:id')
    // @ApiHeader({
//     name: 'x-access-token',
//     required: true
// })
    // @UseGuards(JwtAuthGuard)
    @HttpCode(HttpStatus.OK)
    // @ApiHeader({
//     name: 'x-access-token',
//     required: true
// })
    async getOperatorDriver(
      @Param('id') id: string,
      @Query() query: paginatedDriverDto,
    ) {
      try {
        // `id` here represents operatorId; return driver list with populated fields
        // (operatorDetails, ambulanceDetails/vehicleDetails) using the same aggregation
        // as `/getlist`.
        const data = await this.driverService.driverList(query, id);
        return data;
      } catch (error) {
        throw error;
      }
    
    }

    @Get("/getlist")
    @ApiHeader({
        name: 'x-access-token',
        required: true
    })
    @UseGuards(JwtAuthGuard)
    @HttpCode(HttpStatus.OK)
    async getDriverList(@Query() query:paginatedDriverDto, @Req() req: any){
    
        try {
            // Extract operatorId from token - required for filtering
            const user = req.user;
            if (!user) {
                throw new BadRequestException('User data not found in request. Please ensure token is valid.');
            }

            // If token belongs to operator, it usually contains `operatorId`.
            // If token belongs to driver, it usually contains only `userId`,
            // so we must resolve operatorId from DB.
            let operatorId: string | undefined = user.operatorId;
            if (!operatorId) {
              operatorId = await this.driverService.getOperatorIdByUserId(user.userId);
            }

            const data = await this.driverService.driverList(query, operatorId);
          return data;
        } catch (error) {
          throw (error)  
        }
    }

    @Get('/dashboard/:driverId')
    @HttpCode(HttpStatus.OK)
    @ApiOperation({
      summary: 'Driver trip dashboard counts',
      description:
        'totalTripCount = completed bookings; todayTripCount = completed today (UTC day, by updatedAt); cancelledCount = rejected bookings.',
    })
    async getDriverTripDashboard(@Param('driverId') driverId: string) {
      return this.driverService.getDriverTripDashboard(driverId);
    }

    @Delete('/delete/:id')
    // @ApiHeader({
    //     name: 'x-access-token',
    //     required: true
    // })
    // @UseGuards(JwtAuthGuard)
    @HttpCode(HttpStatus.OK)
    async deleteDriver(@Param('id') id: string) {
        try {
            const data = await this.driverService.deleteDriver(id);
            return data;
        } catch (error) {
            throw error;
        }
    }

    @Patch('/update-duty-status/:id')
    @HttpCode(HttpStatus.OK)
    @ApiOperation({ summary: 'Update driver duty status (isOnDuty)' })
    async updateDriverDutyStatus(
        @Param('id') id: string,
        @Body() model: UpdateDriverDutyStatusDto
    ) {
        try {
            const data = await this.driverService.updateDriverDutyStatus(id, model.isOnDuty);
            return data;
        } catch (error) {
            throw error;
        }
    }

}
