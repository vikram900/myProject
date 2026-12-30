import { ApiProperty } from "@nestjs/swagger";
import { IsArray, IsNumber, IsNotEmpty, Matches, IsOptional, Min, Max } from "class-validator";

export class AddLiveLocationDto {
    @ApiProperty({default:""})
    driverId: string;

    @ApiProperty()
    @IsOptional()
    ambulanceId: string;

    @ApiProperty()
    @IsOptional()
    vehicleId: string;

    @ApiProperty()
    operatorId: string;

    @ApiProperty({
        description: 'Live location in GeoJSON format with coordinates in [longitude, latitude] order. MongoDB GeoJSON requires coordinates in [longitude, latitude] order',
        example: { type: 'Point', coordinates: [77.1025, 28.7041] }
    })
    @IsNotEmpty({ message: 'Location is required' })
    location: {
        type: string;
        coordinates: [number, number];
    };

    @ApiProperty()
    liveLocationName: string;

    @ApiProperty()
    @IsOptional()
    status: string;

    @ApiProperty({ example: '14:30', description: 'Start time in HH:mm format' })
    @IsNotEmpty()
    @Matches(/^([01]?[0-9]|2[0-3]):[0-5][0-9]$/, {
        message: 'Invalid time format. Use HH:mm (24-hour format)'
    })
    startTime: string;

    @ApiProperty({ example: '15:45', description: 'End time in HH:mm format' })
    @IsNotEmpty()
    @Matches(/^([01]?[0-9]|2[0-3]):[0-5][0-9]$/, {
        message: 'Invalid time format. Use HH:mm (24-hour format)'
    })
    endTime: string;
}

export class UpdateLocationDto {
    @ApiProperty()
    @IsOptional()
    driverId: string;
    
    @ApiProperty({ required: false })
    @IsOptional()
    ambulanceId?: string;
    
    @ApiProperty({ required: false })
    @IsOptional()
    operatorId?: string;
    
    @ApiProperty({ required: false })
    @IsOptional()
    latitude: number;
    
    @ApiProperty({ required:false })
    @IsOptional()
    longitude: number;
    
    @ApiProperty({ required: false })
    @IsOptional()
    liveLocationName?: string;

    @ApiProperty()
    @IsOptional()
    status: string;

    @ApiProperty({ example: '14:30', description: 'Start time in HH:mm format', required: false })
    @IsOptional()
    @Matches(/^([01]?[0-9]|2[0-3]):[0-5][0-9]$/, {
        message: 'Invalid time format. Use HH:mm (24-hour format)'
    })
    startTime?: string;

    @ApiProperty({ example: '15:45', description: 'End time in HH:mm format', required: false })
    @IsOptional()
    @Matches(/^([01]?[0-9]|2[0-3]):[0-5][0-9]$/, {
        message: 'Invalid time format. Use HH:mm (24-hour format)'
    })
    endTime?: string;
}

export class paginatedDataDto {
    @ApiProperty({ required: false })
    page_number: number;
  
    @ApiProperty({ required: false })
    page_size: number;
  
    @ApiProperty({ required: false })
    search: string;
}

export class NearbyLocationsQueryDto {
  @ApiProperty({ description: 'Latitude coordinate', example: 37.7749 })
  @IsNumber({}, { message: 'Latitude must be a valid number' })
  @IsNotEmpty({ message: 'Latitude is required' })
  latitude: number;

  @ApiProperty({ description: 'Longitude coordinate', example: -122.419 })
  @IsNumber({}, { message: 'Longitude must be a valid number' })
  @IsNotEmpty({ message: 'Longitude is required' })
  longitude: number;

  @ApiProperty({ 
    description: 'Optional: Filter by current time (true/false)',
    required: false,
    example: true 
  })
  filterByCurrentTime?: boolean;
}

export class NearbyLocationsRiderQueryDto {
    @ApiProperty({ description: 'Latitude coordinate', example: 37.7749 })
    @IsNumber({}, { message: 'Latitude must be a valid number' })
    @IsNotEmpty({ message: 'Latitude is required' })
    latitude: number;
  
    @ApiProperty({ description: 'Longitude coordinate', example: -122.419 })
    @IsNumber({}, { message: 'Longitude must be a valid number' })
    @IsNotEmpty({ message: 'Longitude is required' })
    longitude: number;
}