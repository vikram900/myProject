import {
    UseGuards,
    Controller,
    BadRequestException,
    ValidationPipe,
    Get,
    Post,
    Body,
    Header,
    HttpCode,
    HttpStatus,
    Param,
    Query,
    Put,
    UseInterceptors,
    UploadedFiles,
} from '@nestjs/common';
import {
    CreateVehicleDto,
    paginatedDataDto,
    UpdateVehicleDto,
} from './dto';
import { VehicleService } from './vehicle.service';
import {
    ApiTags,
    ApiConsumes,
    ApiBody,
    ApiHeader,
    ApiOperation,
    ApiParam,
} from '@nestjs/swagger';
import { FilesInterceptor } from '@nestjs/platform-express';
import { memoryStorage } from 'multer';
import { JwtAuthGuard } from 'src/app/helpers/graurds/auth.gaurd';

@ApiTags('vehicle')
@Controller('vehicle')
export class VehicleController {
    constructor(private vehicleService: VehicleService) {}

    @Post('/add')
    // @ApiHeader({
//     name: 'x-access-token',
//     required: true
// })
    // @UseGuards(JwtAuthGuard)
    @UseInterceptors(FilesInterceptor('gallery', 5, {
        storage: memoryStorage(),
        limits: { fileSize: 5 * 1024 * 1024 },
    }))
    @ApiConsumes('multipart/form-data')
    @ApiBody({
        description: 'Create a new vehicle entry',
        type: CreateVehicleDto,
    })
    @HttpCode(HttpStatus.CREATED)
    async addVehicle(
        @Body() model: CreateVehicleDto,
        @UploadedFiles() files: Express.Multer.File[]
    ) {
        try {
            const data = await this.vehicleService.createVehicle(model, files);
            return data;
        } catch (error) {
            throw error;
        }
    }

    @Get('/getlist')
    // @ApiHeader({
//     name: 'x-access-token',
//     required: true
// })
    // @UseGuards(JwtAuthGuard)
    @HttpCode(HttpStatus.OK)
    async getVehicleList(@Query() query: paginatedDataDto) {
        try {
            const data = await this.vehicleService.vehicleList(query);
            return data;
        } catch (error) {
            throw error;
        }
    }

    @Get('/getbyid/:id')
    // @ApiHeader({
//     name: 'x-access-token',
//     required: true
// })
    // @UseGuards(JwtAuthGuard)
    @HttpCode(HttpStatus.OK)
    async getById(@Param('id') id: string) {
        try {
            const data = await this.vehicleService.getVehicleById(id);
            return data;
        } catch (error) {
            throw error;
        }
    }

    @Get('/get/operator/vehicles/:id')
    // @ApiHeader({
//     name: 'x-access-token',
//     required: true
// })
    // @UseGuards(JwtAuthGuard)
    @ApiOperation({ summary: 'Get all vehicles for a specific operator' })
    @ApiParam({ name: 'id', description: 'Operator ID' })
    @HttpCode(HttpStatus.OK)
    async getOperatorVehicles(@Param('id') id: string) {
        try {
            const data = await this.vehicleService.getVehiclesByOperatorId(id);
            return {
                success: true,
                message: 'Operator vehicles retrieved successfully',
                data,
            };
        } catch (error) {
            throw error;
        }
    }

    @Get('/get/driver/vehicles/:id')
    // @ApiHeader({
//     name: 'x-access-token',
//     required: true
// })
    // @UseGuards(JwtAuthGuard)
    @ApiOperation({ summary: 'Get all vehicles for a specific driver' })
    @ApiParam({ name: 'id', description: 'Driver ID' })
    @HttpCode(HttpStatus.OK)
    async getDriverVehicles(@Param('id') id: string) {
        try {
            const data = await this.vehicleService.getVehiclesByDriverId(id);
            return {
                success: true,
                message: 'Driver vehicles retrieved successfully',
                data,
            };
        } catch (error) {
            throw error;
        }
    }

    @Put('/update/:vehicleId')
    // @ApiHeader({
//     name: 'x-access-token',
//     required: true
// })
    // @UseGuards(JwtAuthGuard)
    @ApiConsumes('multipart/form-data')
    @ApiBody({
        description: 'Update vehicle details and images',
        type: UpdateVehicleDto,
    })
    @UseInterceptors(FilesInterceptor('gallery', 5, {
        storage: memoryStorage(),
        limits: { fileSize: 5 * 1024 * 1024 },
    }))
    @HttpCode(HttpStatus.OK)
    async updateVehicle(
        @Param('vehicleId') vehicleId: string,
        @Body(new ValidationPipe({ transform: true })) model: UpdateVehicleDto,
        @UploadedFiles() files: Express.Multer.File[]
    ) {
        try {
            const data = await this.vehicleService.updateVehicle(vehicleId, model, files);
            return data;
        } catch (error) {
            throw error;
        }
    }
}
