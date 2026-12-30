import { Injectable, BadRequestException, HttpStatus } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { LiveLocation } from 'src/app/schema';
import { AddLiveLocationDto, UpdateLocationDto, paginatedDataDto, NearbyLocationsQueryDto } from './dto';
import { v4 as uuid } from 'uuid';
import { MESSAGES, FileUploadService } from '@app/common';
import { Driver, driverRoleType } from 'src/app/schema/driver.schema';
import {Vehicle} from 'src/app/schema'

@Injectable()
export class LiveLocationService {
    constructor(
        @InjectModel(LiveLocation.name) private liveLocationModel: Model<LiveLocation>,
        @InjectModel(Driver.name) private driverModel: Model<Driver>,
        private readonly fileUploadService: FileUploadService,
        // @InjectModel(Vehicle.name) private vehicleModel : Model<Vehicle>
    ) { }

    private async safeGeneratePublicUrl(fileUrl?: string | null): Promise<string | null> {
        if (!fileUrl) return null;
        try {
            return await this.fileUploadService.generatePublicUrl(fileUrl);
        } catch (error) {
            console.error(`Failed to generate public URL for file: ${fileUrl}`, error);
            return null;
        }
    }

    /**
     * Validates and formats coordinates for MongoDB GeoJSON storage
     * @param longitude - Longitude coordinate (-180 to 180)
     * @param latitude - Latitude coordinate (-90 to 90)
     * @returns Formatted location object with coordinates in [longitude, latitude] order
     */
    private validateAndFormatCoordinates(longitude: number, latitude: number) {
        if (typeof longitude !== 'number' || typeof latitude !== 'number') {
            throw new BadRequestException('Coordinates must be valid numbers');
        }
        
        if (longitude < -180 || longitude > 180) {
            throw new BadRequestException('Invalid longitude. Must be between -180 and 180');
        }
        
        if (latitude < -90 || latitude > 90) {
            throw new BadRequestException('Invalid latitude. Must be between -90 and 90');
        }

        return {
            type: 'Point',
            coordinates: [longitude, latitude] // MongoDB GeoJSON format: [longitude, latitude]
        };
    }

    /**
     * Converts time string (HH:mm) to minutes for proper comparison
     * @param timeString - Time in HH:mm format
     * @returns Number of minutes since midnight
     */
    private timeStringToMinutes(timeString: string): number {
        const [hours, minutes] = timeString.split(':').map(Number);
        return hours * 60 + minutes;
    }

    /**
     * Validates that startTime is before endTime
     * Handles both same-day and next-day scenarios
     * @param startTime - Start time in HH:mm format
     * @param endTime - End time in HH:mm format
     */
    private validateTimeRange(startTime: string, endTime: string) {
        const startMinutes = this.timeStringToMinutes(startTime);
        const endMinutes = this.timeStringToMinutes(endTime);
        
        // If end time is earlier than start time, check if it's a reasonable next-day scenario
        if (endMinutes < startMinutes) {
            // If the difference is more than 6 hours, assume it's next day (e.g., 9:30 AM to 1:45 AM next day)
            const timeDifference = startMinutes - endMinutes;
            if (timeDifference > 6 * 60) {
                // This is valid - it means the shift goes into the next day
                return;
            }
        }
        
        // For same-day times, end time must be after start time
        if (startMinutes >= endMinutes) {
            throw new BadRequestException('startTime must be less than endTime');
        }
    }

    /**
     * Updates location coordinates, handling partial updates
     * @param liveLoc - The live location document to update
     * @param newLongitude - New longitude (optional)
     * @param newLatitude - New latitude (optional)
     */
    private updateLocationCoordinates(liveLoc: any, newLongitude?: number, newLatitude?: number) {
        if (newLongitude !== undefined || newLatitude !== undefined) {
            // Get current coordinates or use provided ones
            const currentCoords = liveLoc.location?.coordinates || [0, 0];
            const longitude = newLongitude !== undefined ? newLongitude : currentCoords[0];
            const latitude = newLatitude !== undefined ? newLatitude : currentCoords[1];
            
            // Validate and format the coordinates
            const formattedLocation = this.validateAndFormatCoordinates(longitude, latitude);
            liveLoc.location = formattedLocation;
        }
    }

    async addLocation(model: AddLiveLocationDto) {
        const {
          location,
          driverId,
          operatorId,
          ambulanceId,
          vehicleId,
          liveLocationName,
          startTime,
          endTime,
          status,
        } = model;
      
        if (!startTime || !endTime) {
          throw new BadRequestException('startTime and endTime are required');
        }
        
        if (!status || status.trim() === '') {
          throw new BadRequestException('Status is required');
        }
      
        const timeRegex = /^([01]?[0-9]|2[0-3]):[0-5][0-9]$/;
        if (!timeRegex.test(startTime)) {
          throw new BadRequestException('Invalid startTime format. Use HH:mm (24-hour format)');
        }
        if (!timeRegex.test(endTime)) {
          throw new BadRequestException('Invalid endTime format. Use HH:mm (24-hour format)');
        }

        // Validate that startTime is before endTime
        this.validateTimeRange(startTime, endTime);
      
        if (
          !location ||
          location.type !== 'Point' ||
          !Array.isArray(location.coordinates) ||
          location.coordinates.length !== 2
        ) {
          throw new BadRequestException(`Invalid location format. Expected { type: 'Point', coordinates: [longitude, latitude] }. Received: ${JSON.stringify(location)}`);
        }

        // Validate and format coordinates using helper method
        const [longitude, latitude] = location.coordinates;
        
        // Convert coordinates to numbers if they're strings
        const longNum = Number(longitude);
        const latNum = Number(latitude);
        
        // Ensure coordinates are valid numbers
        if (isNaN(longNum) || isNaN(latNum)) {
          throw new BadRequestException("Coordinates must be valid numbers. Received: " + JSON.stringify(location.coordinates));
        }
        
        const formattedLocation = this.validateAndFormatCoordinates(longNum, latNum);
      
        // Fetch driverType from driverId
        let driverType;
        if (driverId) {
            const driver = await this.driverModel.findOne({ driverId, isDeleted: false });
            if (!driver) {
                throw new BadRequestException('Driver not found');
            }
            driverType = driver.driverType;
        }
        

        // Conditional validation based on driverType
        if (driverType === 'ambulance_driver' && !ambulanceId) {
            throw new BadRequestException('ambulanceId is required for ambulance_driver');
        }
        if (driverType === 'rider' && (!vehicleId || vehicleId.trim() === '')) {
            throw new BadRequestException('vehicleId is required for rider');
        }
      
        // Prevent overlapping time ranges for the same ambulance
        if (ambulanceId) {
          const existingAmbulanceTime = await this.liveLocationModel.findOne({
            ambulanceId,
            isDeleted: false,
            $or: [
              {
                startTime: { $lt: endTime },
                endTime: { $gt: startTime }
              }
            ]
          });
      
          if (existingAmbulanceTime) {
            throw new BadRequestException('Time range conflicts with another location for this ambulance');
          }
        }
      
        // Prevent overlapping time ranges for the same driver (on different ambulances)
        if (driverId) {
          const driverConflict = await this.liveLocationModel.findOne({
            driverId,
            ambulanceId: { $ne: ambulanceId },
            isDeleted: false,
            $or: [
              {
                startTime: { $lt: endTime },
                endTime: { $gt: startTime }
              }
            ]
          });
      
          if (driverConflict) {
            throw new BadRequestException('Driver is already assigned to another ambulance during this time');
          }
        }
      
        const payload = {
          liveLocationId: uuid(),
          operatorId,
          ambulanceId: ambulanceId || undefined,
          vehicleId: vehicleId && vehicleId.trim() !== '' ? vehicleId : undefined,
          driverId,
          location: formattedLocation, // Use the validated and formatted location
          liveLocationName,
          startTime,
          endTime,
          status: status.trim(), // Ensure status is trimmed and not empty
          isDeleted: false,
          createdOn: new Date(),
          modifiedOn: new Date(),
        };
      
        const data = await this.liveLocationModel.create(payload);
      
        return {
          statusCode: HttpStatus.CREATED,
          message: 'Location added successfully',
          data,
        };
      }
      

      async updateLiveLocation(id: string, model: UpdateLocationDto) {
        const liveLoc = await this.liveLocationModel.findOne({
          liveLocationId: id,
          isDeleted: false,
        });
      
        if (!liveLoc) {
          throw new BadRequestException(MESSAGES.NOT_FOUND);
        }
      
        const { startTime: newStart, endTime: newEnd } = model;
        const startTime = newStart || liveLoc.startTime;
        const endTime = newEnd || liveLoc.endTime;
      
        const timeRegex = /^([01]?[0-9]|2[0-3]):[0-5][0-9]$/;
        if (newStart && !timeRegex.test(newStart)) {
          throw new BadRequestException('Invalid start time format. Use HH:mm (24-hour format)');
        }
        if (newEnd && !timeRegex.test(newEnd)) {
          throw new BadRequestException('Invalid end time format. Use HH:mm (24-hour format)');
        }
        
        
        this.validateTimeRange(startTime, endTime);
      
        if (liveLoc.ambulanceId) {
          const conflict = await this.liveLocationModel.findOne({
            ambulanceId: liveLoc.ambulanceId,
            liveLocationId: { $ne: id },
            isDeleted: false,
            $or: [
              {
                startTime: { $lt: endTime },
                endTime: { $gt: startTime },
              },
            ],
          });
      
          if (conflict) {
            throw new BadRequestException('Time range conflicts with another location for this ambulance');
          }
        }
      
        // Check driver time conflicts
        const driverId = model.driverId || liveLoc.driverId;
        if (driverId) {
          const driverConflict = await this.liveLocationModel.findOne({
            driverId,
            ambulanceId: { $ne: liveLoc.ambulanceId },
            liveLocationId: { $ne: id },
            isDeleted: false,
            $or: [
              {
                startTime: { $lt: endTime },
                endTime: { $gt: startTime },
              },
            ],
          });
      
          if (driverConflict) {
            throw new BadRequestException('Driver is already assigned to another ambulance during this time period');
          }
        }
      
        await this.setLocation(model, liveLoc);
        return {
          statusCode: HttpStatus.OK,
          message: MESSAGES.UPDATED,
          data: liveLoc,
        };
      }
      
      async setLocation(model: UpdateLocationDto, liveLoc: any) {
        const {
          driverId,
          ambulanceId,
          status,
          startTime,
          endTime,
          liveLocationName,
          latitude,
          longitude,
        } = model;
      console.log(model,"here is model")
        if (driverId) liveLoc.driverId = driverId;
        if (ambulanceId) liveLoc.ambulanceId = ambulanceId;
        if (startTime) liveLoc.startTime = startTime;
        if (endTime) liveLoc.endTime = endTime;
        if (status) liveLoc.status = status;
        if (liveLocationName) liveLoc.liveLocationName = liveLocationName;
      
        // Handle coordinate updates
        this.updateLocationCoordinates(liveLoc, longitude, latitude);
      
        liveLoc.modifiedOn = new Date();
        await liveLoc.save();
        return liveLoc;
      }
      

    async getList(query: paginatedDataDto, operatorId?: string) {
        try {
            let { page_number, page_size, search } = query;
            
            // Ensure page_number and page_size are valid numbers with defaults
            page_number = Math.max(1, Number(page_number) || 1);
            page_size = Math.max(1, Number(page_size) || 10);

            const skip = (page_number - 1) * page_size;
            const matchQuery: any = { isDeleted: false };

            // Add operatorId filter to show only live locations for this operator
            if (operatorId) {
                matchQuery.operatorId = operatorId;
            }

            if (search) {
                matchQuery.$or = [
                    { type: { $regex: search, $options: 'i' } },
                    { registrationNumber: { $regex: search, $options: 'i' } }
                ];
            }

            const pipeline: any = [
                { $match: matchQuery },
                { $sort: { createdOn: -1 } },
                {
                    $lookup: {
                        from: 'ambulances',
                        localField: 'ambulanceId',
                        foreignField: 'ambulanceId',
                        as: 'ambulanceDetails'
                    }
                },
                { $unwind: { path: '$ambulanceDetails', preserveNullAndEmptyArrays: true } },
                {
                    $lookup: {
                        from: 'vehicles',
                        localField: 'vehicleId',
                        foreignField: 'vehicleId',
                        as: 'vehicleDetails'
                    }
                },
                { $unwind: { path: '$vehicleDetails', preserveNullAndEmptyArrays: true } },
                {
                    $lookup: {
                        from: 'drivers',
                        localField: 'driverId',
                        foreignField: 'driverId',
                        as: 'driverDetails'
                    }
                },
                { $unwind: { path: '$driverDetails', preserveNullAndEmptyArrays: true } },
                {
                    $lookup: {
                        from: 'operators',
                        localField: 'operatorId',
                        foreignField: 'operatorId',
                        as: 'operatorDetails'
                    }
                },
                { $unwind: { path: '$operatorDetails', preserveNullAndEmptyArrays: true } },
                {
                    $facet: {
                        total: [{ $count: 'count' }],
                        data: [
                            { $skip: skip },
                            { $limit: page_size },
                            {
                                $project: {
                                    _id: 0,
                                    liveLocationId: 1,
                                    ambulanceId: 1,
                                    vehicleId: 1,
                                    driverId: 1,
                                    location: 1,
                                    status: 1,
                                    startTime: 1,
                                    endTime: 1,
                                    liveLocationName: 1,
                                    createdOn: 1,
                                    operatorDetails: 1,
                                    ambulanceDetails: 1,
                                    vehicleDetails: 1,
                                    driverDetails: {
                                        driverId: 1,
                                        firstName: 1,
                                        lastName: 1,
                                        email: 1,
                                        phoneNumber: 1,
                                        profilePic: 1,
                                        driverType: 1,
                                        status: 1,
                                        city: 1,
                                        state: 1,
                                        address: 1,
                                        pinCode: 1,
                                        gender: 1
                                    }
                                }
                            }
                        ]
                    }
                }
            ];

            const [data] = await this.liveLocationModel.aggregate(pipeline).exec();

            const rows = data?.data || [];
            const dataWithDriverPicUrls = await Promise.all(
                rows.map(async (item: any) => {
                    const driver = item.driverDetails;
                    if (!driver) {
                        return item;
                    }
                    const profilePicPreSignedUrl = await this.safeGeneratePublicUrl(driver.profilePic);
                    return {
                        ...item,
                        driverDetails: {
                            ...driver,
                            profilePicPreSignedUrl,
                        },
                    };
                }),
            );

            return {
                totalRecords: data?.total?.[0]?.count || 0,
                page_number,
                page_size,
                totalPages: Math.ceil((data?.total?.[0]?.count || 0) / page_size),
                data: dataWithDriverPicUrls,
            };
        } catch (error) {
            throw new Error(`Error fetching location list: ${error.message}`);
        }
    }

    async getOne(id: string) {
        try {
            const data = await this.liveLocationModel.findOne({
                liveLocationId: id,
                isDeleted: false
            });
            if (!data) {
                throw new BadRequestException('data not found');
            }
            return {
                message: "location fetch get successfully",
                data: data,
            }
        } catch (error) {
            throw (error)
        }
    }

    async getNearbyLiveLocations(query: NearbyLocationsQueryDto) {        
        try {
            const { latitude, longitude, filterByCurrentTime } = query;
            const RADIUS_IN_METERS = 20000; // 20 km
    
            // Validate coordinates
            if (latitude === undefined || longitude === undefined) {
                throw new BadRequestException("Latitude and longitude are required");
            }
            
            const lat = Number(latitude);
            const long = Number(longitude);
            
            if (isNaN(lat) || isNaN(long)) {
                throw new BadRequestException(`Invalid latitude or longitude. Received: lat=${latitude}, long=${longitude}`);
            }
            
            // Validate coordinate ranges
            if (lat < -90 || lat > 90) {
                throw new BadRequestException(`Invalid latitude: ${lat}. Must be between -90 and 90`);
            }
            
            if (long < -180 || long > 180) {
                throw new BadRequestException(`Invalid longitude: ${long}. Must be between -180 and 180`);
            }
            
            // Check if there are any documents in the collection
            const totalDocuments = await this.liveLocationModel.countDocuments({ isDeleted: false });
            
            if (totalDocuments === 0) {
                return [];
            }
            
            // COMMENTED OUT: Time-related variables not needed since time filtering is disabled
            // const now = new Date();
            // const currentTime = now.toTimeString().substring(0, 5); // "HH:mm"
            // 
            // // Convert current time to minutes for proper comparison
            // const currentTimeMinutes = this.timeStringToMinutes(currentTime);
    
            let pipeline: any[] = [
                {
                    $geoNear: {
                        near: { type: 'Point', coordinates: [long, lat] }, // MongoDB expects [longitude, latitude]
                        distanceField: 'distance',
                        maxDistance: RADIUS_IN_METERS,
                        spherical: true,
                    },
                },
                {
                    $match: { isDeleted: false,status: { $regex: /^active$/i }  },
                }
            ];

            // if (filterByCurrentTime) {
            //     pipeline.push({
            //         $match: {
            //             $and: [
            //                 { startTime: { $lte: currentTime } },
            //                 { endTime: { $gte: currentTime } }
            //             ]
            //         }
            //     });
            // }

            // Add the rest of the pipeline
            pipeline.push(
                {
                    $lookup: {
                        from: 'operators',
                        localField: 'operatorId',
                        foreignField: 'operatorId',
                        as: 'operatorDetails',
                    },
                },
                {
                    $unwind: {
                        path: '$operatorDetails',
                        preserveNullAndEmptyArrays: true,
                    },
                },
                {
                    $lookup: {
                        from: 'ambulances',
                        localField: 'ambulanceId',
                        foreignField: 'ambulanceId',
                        as: 'ambulanceDetails',
                    },
                },
                {
                    $unwind: {
                        path: '$ambulanceDetails',
                        preserveNullAndEmptyArrays: true,
                    },
                },
                {
                    $lookup: {
                        from: 'ambulancetypes',
                        localField: 'ambulanceDetails.type',
                        foreignField: 'ambulanceTypeId',
                        as: 'ambulanceTypeDetails',
                    },
                },
                {
                    $unwind: {
                        path: '$ambulanceTypeDetails',
                        preserveNullAndEmptyArrays: true,
                    },
                },
                {
                    $lookup: {
                        from: 'drivers',
                        localField: 'driverId',
                        foreignField: 'driverId',
                        as: 'driverDetails',
                    },
                },
                {
                    $unwind: {
                        path: '$driverDetails',
                        preserveNullAndEmptyArrays: true,
                    },
                },
                {
                    $lookup: {
                        from: 'ambulanceprices',
                        let: { ambId: '$ambulanceId' },
                        pipeline: [
                            {
                                $match: {
                                    $expr: {
                                        $and: [
                                            { $eq: ['$$ambId', '$ambulanceId'] },
                                            { $eq: ['$isDeleted', false] }
                                        ]
                                    }
                                }
                            }
                        ],
                        as: 'ambulancePriceDetails',
                    },
                },
                {
                    $unwind: {
                        path: '$ambulancePriceDetails',
                        preserveNullAndEmptyArrays: true
                    }
                },
                {
                    $match: {
                        'driverDetails.driverType': { $ne: 'rider' },
                        'driverDetails.isOnDuty': true
                    }
                }
            );

            
            const data = await this.liveLocationModel.aggregate([
                ...pipeline,
                {
                    $project: {
                        liveLocationId: 1,
                        operatorId: 1,
                        ambulanceId: 1,
                        driverId: 1,
                        location: 1,
                        distance: { $divide: ['$distance', 1000] }, // Convert meters to kilometers
                        startTime: 1,
                        endTime: 1,
                        time: 1,
                        status: 1,
                        operatorDetails: 1,
                        ambulanceDetails: 1,
                        driverDetails: 1,
                        ambulancePriceDetails: 1,
                        ambulanceTypeDetails: {
                            ambulanceTypeId: 1,
                            title: 1,
                            isDeleted: 1,
                            createdOn: 1,
                            modifiedOn: 1
                        }
                    },
                },
                { $sort: { distance: 1 as 1 } }
            ]);

            return data;
        } catch (error) {
            if (error instanceof BadRequestException) {
                throw error;
            }
            throw new BadRequestException(`Error fetching nearby locations: ${error.message}`);
        }
    }


    

    async getNearbyRiderLocations(latitude: number, longitude: number) {
        try {
            const RADIUS_IN_METERS = 20000; // 20 km
            
            // Validate coordinates
            if (latitude === undefined || longitude === undefined) {
                throw new BadRequestException("Latitude and longitude are required");
            }
            
            const lat = Number(latitude);
            const long = Number(longitude);
            
            if (isNaN(lat) || isNaN(long)) {
                throw new BadRequestException(`Invalid latitude or longitude. Received: lat=${latitude}, long=${longitude}`);
            }
            
            // Validate coordinate ranges
            if (lat < -90 || lat > 90) {
                throw new BadRequestException(`Invalid latitude: ${lat}. Must be between -90 and 90`);
            }
            
            if (long < -180 || long > 180) {
                throw new BadRequestException(`Invalid longitude: ${long}. Must be between -180 and 180`);
            }
            
            const pipeline: any[] = [
                {
                    $geoNear: {
                        near: { type: 'Point', coordinates: [long, lat] }, // MongoDB expects [longitude, latitude]
                        distanceField: 'distance',
                        maxDistance: RADIUS_IN_METERS,
                        spherical: true,
                    },
                },
                {
                    $match: {
                        isDeleted: false,
                        status: { $regex: /^active$/i },
                    },
                },
                {
                    $lookup: {
                        from: 'vehicles',
                        localField: 'vehicleId',
                        foreignField: 'vehicleId',
                        as: 'vehicleDetails',
                    },
                },
                { $unwind: { path: '$vehicleDetails', preserveNullAndEmptyArrays: true } },
                {
                    $lookup: {
                        from: 'drivers',
                        localField: 'driverId',
                        foreignField: 'driverId',
                        as: 'driverDetails',
                    },
                },
                { $unwind: { path: '$driverDetails', preserveNullAndEmptyArrays: false } },
                { $match: { 'driverDetails.driverType': 'rider', 'driverDetails.isOnDuty': true } },
                {
                    $project: {
                        vehicleDetails: 1,
                        liveLocationId: 1,
                        operatorId: 1,
                        ambulanceId: 1,
                        driverId: 1,
                        location: 1,
                        distance: { $divide: ['$distance', 1000] }, // Convert meters to kilometers
                        startTime: 1,
                        endTime: 1,
                        time: 1,
                        status: 1,
                        operatorDetails: 1,
                        ambulanceDetails: 1,
                        driverDetails: 1,
                        ambulanceTypeDetails: {
                            ambulanceTypeId: 1,
                            title: 1,
                            isDeleted: 1,
                            createdOn: 1,
                            modifiedOn: 1
                        }
                    },
                },
                { $sort: { distance: 1 } }
            ];
            
            const data = await this.liveLocationModel.aggregate(pipeline);
            return data;
        } catch (error) {
            if (error instanceof BadRequestException) {
                throw error;
            }
            throw new BadRequestException(`Error fetching nearby rider locations: ${error.message}`);
        }
    }

    async getNearbyAmbulanceDriverLocations(latitude: number, longitude: number, filterByCurrentTime: boolean) {
        try {
            const RADIUS_IN_METERS = 20000; // 20 km
            
            // Validate coordinates
            if (latitude === undefined || longitude === undefined) {
                throw new BadRequestException("Latitude and longitude are required");
            }
            
            const lat = Number(latitude);
            const long = Number(longitude);
            
            if (isNaN(lat) || isNaN(long)) {
                throw new BadRequestException(`Invalid latitude or longitude. Received: lat=${latitude}, long=${longitude}`);
            }
            
            // Validate coordinate ranges
            if (lat < -90 || lat > 90) {
                throw new BadRequestException(`Invalid latitude: ${lat}. Must be between -90 and 90`);
            }
            
            if (long < -180 || long > 180) {
                throw new BadRequestException(`Invalid longitude: ${long}. Must be between -180 and 180`);
            }
            
            // COMMENTED OUT: Time-related variables not needed since time filtering is disabled
            // const now = new Date();
            // const currentTime = now.toTimeString().substring(0, 5); // "HH:mm"
            
            const pipeline: any[] = [
                {
                    $geoNear: {
                        near: { type: 'Point', coordinates: [long, lat] }, // MongoDB expects [longitude, latitude]
                        distanceField: 'distance',
                        maxDistance: RADIUS_IN_METERS,
                        spherical: true,
                    },
                },
                { $match: { isDeleted: false } },
                {
                    $lookup: {
                        from: 'operators',
                        localField: 'operatorId',
                        foreignField: 'operatorId',
                        as: 'operatorDetails',
                    },
                },
                { $unwind: { path: '$operatorDetails', preserveNullAndEmptyArrays: true } },
                {
                    $lookup: {
                        from: 'ambulances',
                        localField: 'ambulanceId',
                        foreignField: 'ambulanceId',
                        as: 'ambulanceDetails',
                    },
                },
                { $unwind: { path: '$ambulanceDetails', preserveNullAndEmptyArrays: true } },
                {
                    $lookup: {
                        from: 'ambulancetypes',
                        localField: 'ambulanceDetails.type',
                        foreignField: 'ambulanceTypeId',
                        as: 'ambulanceTypeDetails',
                    },
                },
                { $unwind: { path: '$ambulanceTypeDetails', preserveNullAndEmptyArrays: true } },
                {
                    $lookup: {
                        from: 'drivers',
                        localField: 'driverId',
                        foreignField: 'driverId',
                        as: 'driverDetails',
                    },
                },
                { $unwind: { path: '$driverDetails', preserveNullAndEmptyArrays: true } },
                { $match: { 'driverDetails.driverType': 'ambulance_driver', 'driverDetails.isOnDuty': true } },
                // COMMENTED OUT: Time filtering disabled to return nearby ambulance locations regardless of time
                // ...(filterByCurrentTime
                //     ? [
                //         {
                //             $match: {
                //                 $expr: {
                //                     $and: [
                //                         { $lte: ['$startTime', 'currentTime'] },
                //                         { $gte: ['$endTime', 'currentTime'] }
                //                     ]
                //                 }
                //             }
                //         }
                //     ]
                //     : []),
                {
                    $project: {
                        liveLocationId: 1,
                        operatorId: 1,
                        vehicleId: 1,
                        driverId: 1,
                        location: 1,
                        distance: { $divide: ['$distance', 1000] }, // Convert meters to kilometers
                        startTime: 1,
                        endTime: 1,
                        time: 1,
                        status: 1,
                        operatorDetails: 1,
                        vehicleDetails: 1,
                        driverDetails: 1,
                    },
                },
                { $sort: { distance: 1 } }
            ];
            
            const data = await this.liveLocationModel.aggregate(pipeline);
            return data;
        } catch (error) {
            if (error instanceof BadRequestException) {
                throw error;
            }
            throw new BadRequestException(`Error fetching nearby ambulance driver locations: ${error.message}`);
        }
    }

    async getAll(id: string) {
        try {
            const data = await this.liveLocationModel.find({
                ambulanceId: id,
                isDeleted: false
            });
            if (!data) {
                throw new BadRequestException('data not found');
            }
            return {
                message: " fetch successfully",
                data: data,
            }
        } catch (error) {
            throw (error)
        }
    }

    async updateLocation(ambId: string, model: Record<string, any>) {
        // If coordinates are being updated, validate them
        if (model.latitude !== undefined || model.longitude !== undefined) {
            const currentLocation = await this.liveLocationModel.findOne({ ambulanceId: ambId });
            if (currentLocation) {
                this.updateLocationCoordinates(
                    currentLocation, 
                    model.longitude, 
                    model.latitude
                );
                // Update the model with the formatted location
                model.location = currentLocation.location;
                // Remove individual coordinate fields to avoid confusion
                delete model.latitude;
                delete model.longitude;
            }
        }
        
        return await this.liveLocationModel.findOneAndUpdate(
            { ambulanceId: ambId }, 
            { $set: model },
            { new: true }
        );
    }

    async getByAmbulanceId(ambulanceId:string){
        return await this.liveLocationModel.findOne({ambulanceId:ambulanceId})
    }

    
    async updateLocationByDriverId(driverId: string, model: Record<string, any>) {
        // If coordinates are being updated, validate them
        if (model.latitude !== undefined || model.longitude !== undefined) {
            const currentLocation = await this.liveLocationModel.findOne({ 
                driverId: driverId,
                isDeleted: false 
            });
            if (currentLocation) {
                this.updateLocationCoordinates(
                    currentLocation, 
                    model.longitude, 
                    model.latitude
                );
                // Update the model with the formatted location
                model.location = currentLocation.location;
                // Remove individual coordinate fields to avoid confusion
                delete model.latitude;
                delete model.longitude;
            }
        }
        
        return await this.liveLocationModel.findOneAndUpdate(
            { driverId: driverId, isDeleted: false }, 
            { $set: model },
            { new: true }
        );
    }

    async deleteLiveLocation(id: string) {
        try {
            const liveLocation = await this.liveLocationModel.findOne({ 
                liveLocationId: id,
                isDeleted: false 
            });

            if (!liveLocation) {
                throw new BadRequestException('Live location not found or already deleted');
            }

            // Soft delete - set isDeleted flag
            const deletedLocation = await this.liveLocationModel.findOneAndUpdate(
                { liveLocationId: id },
                { 
                    $set: { 
                        isDeleted: true,
                        modifiedOn: new Date()
                    } 
                },
                { new: true }
            );

            return {
                message: 'Live location deleted successfully',
                data: deletedLocation
            };
        } catch (error) {
            if (error instanceof BadRequestException) {
                throw error;
            }
            throw new BadRequestException(`Failed to delete live location: ${error.message}`);
        }
    }

   
    
}