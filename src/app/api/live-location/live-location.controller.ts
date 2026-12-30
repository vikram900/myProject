import { Controller, Param, Post, Get, HttpException, Header, HttpCode, Query, Put, HttpStatus, Body, UseGuards, ParseFloatPipe, ValidationPipe, Delete, Req } from '@nestjs/common';
import { ApiTags, ApiHeader, ApiQuery } from '@nestjs/swagger';
import { LiveLocationService } from './live-location.service';
import { AddLiveLocationDto, UpdateLocationDto, paginatedDataDto, NearbyLocationsQueryDto } from './dto';
import { JwtAuthGuard } from 'src/app/helpers/graurds/auth.gaurd';

@ApiTags('live-location')
@Controller('live-location')
export class LiveLocationController {
    constructor(private readonly liveLocationService: LiveLocationService) { }

    @Post('/add')
    // @ApiHeader({
//     name: 'x-access-token',
//     required: true
// })
    // @UseGuards(JwtAuthGuard)
    @HttpCode(HttpStatus.OK)
    async add(@Body() model: AddLiveLocationDto) {
        try {
            const data = await this.liveLocationService.addLocation(model);
            return data;
        } catch (error) {
            // Preserve the original status code if it's a BadRequestException
            if (error.status === 400) {
                throw error;
            }
            throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    @Put("/update/:id")
    // @ApiHeader({
//     name: 'x-access-token',
//     required: true
// })
    // @UseGuards(JwtAuthGuard)
    @HttpCode(HttpStatus.OK)
    async Update(@Body() model: UpdateLocationDto, @Param('id') id: string) {
        try {
            console.log(model,"controller ")
            const data = await this.liveLocationService.updateLiveLocation(id, model);
            return data;
        } catch (error) {
            throw (error)
        }
    }

    @Get('/getlist')
    @ApiHeader({
        name: 'x-access-token',
        required: true
    })
    @UseGuards(JwtAuthGuard)
    @HttpCode(HttpStatus.OK)
    async getList(@Query() query: paginatedDataDto, @Req() req?: any) {
        try {
            // Extract operatorId from token
            const user = req.user;
            if (!user) {
                throw new HttpException('User data not found in request. Please ensure token is valid.', HttpStatus.BAD_REQUEST);
            }
            
            // Check both operatorId and userId from decoded token
            const operatorId = user.operatorId || user.userId;
            
            if (!operatorId) {
                throw new HttpException(`Operator ID not found in token. Available fields: ${Object.keys(user).join(', ')}`, HttpStatus.BAD_REQUEST);
            }

            const data = await this.liveLocationService.getList(query, operatorId)
            return {
                message: "location list get successfully",
                data: data
            }
        } catch (error) {
            throw (error)
        }
    }

    @Get('/get/:id')
    // @ApiHeader({
//     name: 'x-access-token',
//     required: true
// })
    // @UseGuards(JwtAuthGuard)
    @HttpCode(HttpStatus.OK)
    async getById(@Param('id') id: string) {
        try {
            const data = await this.liveLocationService.getOne(id);
            return data
        } catch (error) {
            throw (error)
        }
    }

    @Get('/nearby')
    @HttpCode(HttpStatus.OK)
    @ApiQuery({ name: 'latitude', type: Number, required: true, example: 37.7749 })
    @ApiQuery({ name: 'longitude', type: Number, required: true, example: -122.4194 })
    @ApiQuery({ name: 'filterByCurrentTime', type: Boolean, required: false, example: true })
    async getNearbyLocations(
        @Query('latitude', new ParseFloatPipe()) latitude: number,
        @Query('longitude', new ParseFloatPipe()) longitude: number,
        @Query('filterByCurrentTime') filterByCurrentTime?: boolean
    ) {
        try {
            const query = { latitude, longitude, filterByCurrentTime };
            const data = await this.liveLocationService.getNearbyLiveLocations(query);

            return {
                statusCode: HttpStatus.OK,
                count: data.length,
                items: data
            };
        } catch (error) {
            throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    @Get('/nearby-ambulance-drivers')
    @HttpCode(HttpStatus.OK)
    @ApiQuery({ name: 'latitude', type: Number, required: true, example: 37.7749 })
    @ApiQuery({ name: 'longitude', type: Number, required: true, example: -122.4194 })
    @ApiQuery({ name: 'filterByCurrentTime', type: Boolean, required: false, example: true })
    async getNearbyAmbulanceDriverLocations(
        @Query('latitude', new ParseFloatPipe()) latitude: number,
        @Query('longitude', new ParseFloatPipe()) longitude: number,
        @Query('filterByCurrentTime') filterByCurrentTime?: boolean
    ) {
        try {
            if (!latitude || !longitude) {
                throw new HttpException('Latitude and Longitude are required', HttpStatus.BAD_REQUEST);
            }
            const data = await this.liveLocationService.getNearbyAmbulanceDriverLocations(
                latitude,
                longitude,
                filterByCurrentTime
            );
            return {
                statusCode: HttpStatus.OK,
                count: data.length,
                items: data
            };
        } catch (error) {
            throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    @Get('/getlist/:id')
    // @ApiHeader({
//     name: 'x-access-token',
//     required: true
// })
    // @UseGuards(JwtAuthGuard)
    @HttpCode(HttpStatus.OK)
    async getByAmbulanceId(@Param('id') id: string) {
        try {
            const data = await this.liveLocationService.getAll(id);
            return data
        } catch (error) {
            throw (error)
        }
    }

    @Delete('/delete/:id')
    // @ApiHeader({
    //     name: 'x-access-token',
    //     required: true
    // })
    // @UseGuards(JwtAuthGuard)
    @HttpCode(HttpStatus.OK)
    async delete(@Param('id') id: string) {
        try {
            const data = await this.liveLocationService.deleteLiveLocation(id);
            return data;
        } catch (error) {
            throw error;
        }
    }

}