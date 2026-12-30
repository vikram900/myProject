import {
  BadGatewayException,
  BadRequestException,
  Injectable,
  NotFoundException,
  HttpException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { v4 as uuid } from 'uuid';
import { Vehicle } from 'src/app/schema';
import {
  CreateVehicleDto,
  paginatedDataDto,
  UpdateVehicleDto,
} from './dto';
import { FileUploadService } from '@app/common';

@Injectable()
export class VehicleService {
  constructor(
    @InjectModel(Vehicle.name)
    private readonly vehicleModel: Model<Vehicle>,
    private fileUploadService: FileUploadService,
  ) {}

  async createVehicle(model: CreateVehicleDto, files: Express.Multer.File[]) {
    try {
      const {
        operatorId,
        categoryId,
        type,
        registrationNumber,
        location,
        pricingId,
        status,
        liveLocationId,
        description,
        price,
        phoneNumber,
        city,
        state,
        driverId
        
      } = model;

      // Check if driverId already exists in any vehicle
      const existingVehicle = await this.vehicleModel.findOne({
        driverId,
        isDeleted: false,
      });

      if (existingVehicle) {
        throw new BadRequestException(
          'Driver is already assigned to another vehicle. A driver can only be assigned to one vehicle at a time.',
        );
      }

      let galleryImages: { fileUrl: string; imageId: string }[] = [];

      if (files?.length > 0) {
        galleryImages = await Promise.all(
          files.map(async (file) => {
            const fileUrl = await this.fileUploadService.uploadFile(file);
            return { fileUrl, imageId: uuid() };
          }),
        );
      }

      const payload = {
        vehicleId: uuid(),
        driverId,
        operatorId,
        categoryId,
        type,
        registrationNumber,
        location,
        pricingId,
        status,
        liveLocationId,
        gallery: galleryImages,
        description,
        price,
        phoneNumber,
        city,
        state,
        isDeleted: false,
        createdOn: new Date(),
        modifiedOn: new Date(),
      };

      const data = await this.vehicleModel.create(payload);
      return data;
    } catch (error) {
      throw error;
    }
  }

  private async generatePresignedUrlsForVehicle(vehicle: any): Promise<any> {
    const vehicleData: any = { ...vehicle };

    // Generate presigned URLs for driver details
    if (vehicleData.driverDetails && vehicleData.driverDetails.length > 0) {
      const driver = vehicleData.driverDetails[0];
      
      // Driver profilePic presigned URL
      if (driver.profilePic) {
        try {
          driver.profilePicPreSignedUrl = await this.fileUploadService.generatePublicUrl(driver.profilePic);
        } catch (error) {
          driver.profilePicPreSignedUrl = null;
        }
      }

      // Generate presigned URLs for id_proof documents
      if (driver.id_proof && Array.isArray(driver.id_proof)) {
        driver.id_proof = await Promise.all(
          driver.id_proof.map(async (proof: any) => {
            if (proof.copy) {
              try {
                proof.copyPreSignedUrl = await this.fileUploadService.generatePublicUrl(proof.copy);
              } catch (error) {
                proof.copyPreSignedUrl = null;
              }
            }
            return proof;
          })
        );
      }

      // Generate presigned URLs for driving_licenses documents
      if (driver.driving_licenses && Array.isArray(driver.driving_licenses)) {
        driver.driving_licenses = await Promise.all(
          driver.driving_licenses.map(async (license: any) => {
            if (license.copy) {
              try {
                license.copyPreSignedUrl = await this.fileUploadService.generatePublicUrl(license.copy);
              } catch (error) {
                license.copyPreSignedUrl = null;
              }
            }
            return license;
          })
        );
      }

      vehicleData.driverDetails = [driver];
    }

    // Generate presigned URLs for operator profilePic
    if (vehicleData.operatorDetails && vehicleData.operatorDetails.length > 0) {
      const operator = vehicleData.operatorDetails[0];
      if (operator.profilePic) {
        try {
          operator.profilePicPreSignedUrl = await this.fileUploadService.generatePublicUrl(operator.profilePic);
        } catch (error) {
          operator.profilePicPreSignedUrl = null;
        }
      }
      vehicleData.operatorDetails = [operator];
    }

    // Generate presigned URLs for vehicle gallery images
    if (vehicleData.gallery && Array.isArray(vehicleData.gallery)) {
      vehicleData.gallery = await Promise.all(
        vehicleData.gallery.map(async (image: any) => {
          if (image.fileUrl) {
            try {
              image.fileUrlPreSignedUrl = await this.fileUploadService.generatePublicUrl(image.fileUrl);
            } catch (error) {
              image.fileUrlPreSignedUrl = null;
            }
          }
          return image;
        })
      );
    }

    return vehicleData;
  }

  async vehicleList(query: paginatedDataDto) {
    let { pageNumber = 1, pageSize = 10 } = query;
    const { search } = query;

    const pipeline: any[] = [];

    pageNumber = Math.max(1, Math.floor(Number(pageNumber)) || 1);
    pageSize = Math.max(1, Math.floor(Number(pageSize)) || 10);
    const skip = (pageNumber - 1) * pageSize;

    const $match: any = { isDeleted: false };

    if (search) {
      $match['$or'] = [
        { type: { $regex: `.*${search}.*`, $options: 'i' } },
        { registrationNumber: { $regex: `.*${search}.*`, $options: 'i' } },
      ];
    }

    pipeline.push({ $match }, { $sort: { createdOn: -1 } });

    pipeline.push(
      {
        $lookup: {
          from: 'vehicletype',
          localField: 'type',
          foreignField: 'vehicleTypeId',
          as: 'vehicleTypeDetails',
        },
      },
      {
        $lookup: {
          from: 'operators',
          let: { opId: '$operatorId' },
          pipeline: [
            {
              $match: {
                $expr: {
                  $and: [
                    { $ne: ['$$opId', null] },
                    { $ne: ['$$opId', ''] },
                    { $eq: ['$operatorId', '$$opId'] },
                  ],
                },
              },
            },
          ],
          as: 'operatorDetails',
        },
      },
      {
        $lookup: {
          from: 'drivers',
          let: { dId: '$driverId' },
          pipeline: [
            {
              $match: {
                $expr: {
                  $and: [
                    { $ne: ['$$dId', null] },
                    { $ne: ['$$dId', ''] },
                    { $eq: ['$driverId', '$$dId'] },
                    { $eq: ['$isDeleted', false] },
                  ],
                },
              },
            },
          ],
          as: 'driverDetails',
        },
      },
      {
        $lookup: {
          from: 'cities',
          localField: 'city',
          foreignField: 'cityId',
          as: 'cityDetails',
        },
      },
      {
        $lookup: {
          from: 'states',
          localField: 'state',
          foreignField: 'stateId',
          as: 'stateDetails',
        },
      },
      {
        $lookup: {
          from: 'vehiclefeatures',
          localField: 'vehicleId',
          foreignField: 'vehicleId',
          as: 'features',
        },
      },
      {
        $lookup: {
          from: 'vehiclefeaturelists',
          localField: 'features.featureId',
          foreignField: 'featureId',
          as: 'featureDetails',
        },
      },
      {
        $addFields: {
          features: {
            $map: {
              input: '$featureDetails',
              as: 'feature',
              in: {
                featureId: '$$feature.featureId',
                title: '$$feature.title',
                type: '$$feature.type',
                createdOn: '$$feature.createdOn',
              },
            },
          },
        },
      },
      {
        $facet: {
          total: [{ $count: 'count' }],
          data: [
            { $skip: skip },
            { $limit: pageSize },
            {
              $project: {
                _id: 1,
                vehicleId: 1,
                operatorId: 1,
                registrationNumber: 1,
                categoryId: 1,
                type: 1,
                location: 1,
                pricingId: 1,
                status: 1,
                liveLocationId: 1,
                gallery: 1,
                description: 1,
                price: 1,
                phoneNumber: 1,
                city: 1,
                state: 1,
                createdOn: 1,
                operatorDetails: 1,
                driverDetails: 1,
                cityDetails: 1,
                stateDetails: 1,
                vehicleTypeDetails: 1,
                features: 1,
              },
            },
          ],
        },
      },
    );

    const [data] = await this.vehicleModel.aggregate(pipeline);

    // Generate presigned URLs for all vehicles
    const itemsWithPresignedUrls = await Promise.all(
      (data?.data || []).map(async (vehicle: any) => {
        return await this.generatePresignedUrlsForVehicle(vehicle);
      })
    );

    return {
      count: data?.total?.[0]?.count || 0,
      items: itemsWithPresignedUrls,
    };
  }

  async getVehicleById(id: string) {
    try {
      const pipeline = [
        { $match: { vehicleId: id, isDeleted: false } },
        {
          $lookup: {
            from: 'vehicletype',
            localField: 'type',
            foreignField: 'vehicleTypeId',
            as: 'vehicleTypeDetails',
          },
        },
        {
          $lookup: {
            from: 'operators',
            let: { opId: '$operatorId' },
            pipeline: [
              {
                $match: {
                  $expr: {
                    $and: [
                      { $ne: ['$$opId', null] },
                      { $ne: ['$$opId', ''] },
                      { $eq: ['$operatorId', '$$opId'] },
                    ],
                  },
                },
              },
            ],
            as: 'operatorDetails',
          },
        },
        {
          $lookup: {
            from: 'drivers',
            let: { dId: '$driverId' },
            pipeline: [
              {
                $match: {
                  $expr: {
                    $and: [
                      { $ne: ['$$dId', null] },
                      { $ne: ['$$dId', ''] },
                      { $eq: ['$driverId', '$$dId'] },
                      { $eq: ['$isDeleted', false] },
                    ],
                  },
                },
              },
            ],
            as: 'driverDetails',
          },
        },
        {
          $lookup: {
            from: 'cities',
            localField: 'city',
            foreignField: 'cityId',
            as: 'cityDetails',
          },
        },
        {
          $lookup: {
            from: 'states',
            localField: 'state',
            foreignField: 'stateId',
            as: 'stateDetails',
          },
        },
        {
          $lookup: {
            from: 'vehiclefeatures',
            localField: 'vehicleId',
            foreignField: 'vehicleId',
            as: 'features',
          },
        },
        {
          $lookup: {
            from: 'vehiclefeaturelists',
            localField: 'features.featureId',
            foreignField: 'featureId',
            as: 'featureDetails',
          },
        },
        {
          $addFields: {
            features: {
              $map: {
                input: '$featureDetails',
                as: 'feature',
                in: {
                  featureId: '$$feature.featureId',
                  title: '$$feature.title',
                  type: '$$feature.type',
                  createdOn: '$$feature.createdOn',
                },
              },
            },
          },
        },
      ];

      const [data] = await this.vehicleModel.aggregate(pipeline);

      if (!data) {
        throw new NotFoundException('Vehicle not found');
      }

      // Generate presigned URLs for vehicle
      const vehicleWithPresignedUrls = await this.generatePresignedUrlsForVehicle(data);

      return vehicleWithPresignedUrls;
    } catch (error) {
      throw error;
    }
  }

  async getVehiclesByOperatorId(operatorId: string) {
    if (!operatorId) {
      throw new BadRequestException('Operator ID is required');
    }

    const pipeline = [
      { $match: { operatorId, isDeleted: false } },
      {
        $lookup: {
          from: 'vehicletype',
          localField: 'type',
          foreignField: 'vehicleTypeId',
          as: 'vehicleTypeDetails',
        },
      },
      {
        $lookup: {
          from: 'drivers',
          let: { dId: '$driverId' },
          pipeline: [
            {
              $match: {
                $expr: {
                  $and: [
                    { $ne: ['$$dId', null] },
                    { $ne: ['$$dId', ''] },
                    { $eq: ['$driverId', '$$dId'] },
                    { $eq: ['$isDeleted', false] },
                  ],
                },
              },
            },
          ],
          as: 'driverDetails',
        },
      },
      {
        $lookup: {
          from: 'cities',
          localField: 'city',
          foreignField: 'cityId',
          as: 'cityDetails',
        },
      },
      {
        $lookup: {
          from: 'states',
          localField: 'state',
          foreignField: 'stateId',
          as: 'stateDetails',
        },
      },
      {
        $lookup: {
          from: 'vehiclefeatures',
          localField: 'vehicleId',
          foreignField: 'vehicleId',
          as: 'features',
        },
      },
      {
        $lookup: {
          from: 'vehiclefeaturelists',
          localField: 'features.featureId',
          foreignField: 'featureId',
          as: 'featureDetails',
        },
      },
      {
        $addFields: {
          features: {
            $map: {
              input: '$featureDetails',
              as: 'feature',
              in: {
                featureId: '$$feature.featureId',
                title: '$$feature.title',
                type: '$$feature.type',
                createdOn: '$$feature.createdOn',
              },
            },
          },
        },
      },
    ];

    const vehicles = await this.vehicleModel.aggregate(pipeline);

    if (!vehicles.length) {
      throw new NotFoundException('No vehicles found');
    }

    // Generate presigned URLs for all vehicles
    const vehiclesWithPresignedUrls = await Promise.all(
      vehicles.map(async (vehicle: any) => {
        return await this.generatePresignedUrlsForVehicle(vehicle);
      })
    );

    return vehiclesWithPresignedUrls;
  }

  
  async getVehiclesByDriverId(driverId: string) {
    if (!driverId) {
      throw new BadRequestException('Driver ID is required');
    }

    const pipeline = [
      { $match: { driverId, isDeleted: false } },
      {
        $lookup: {
          from: 'vehicletype',
          localField: 'type',
          foreignField: 'vehicleTypeId',
          as: 'vehicleTypeDetails',
        },
      },
      {
        $lookup: {
          from: 'operators',
          let: { opId: '$operatorId' },
          pipeline: [
            {
              $match: {
                $expr: {
                  $and: [
                    { $ne: ['$$opId', null] },
                    { $ne: ['$$opId', ''] },
                    { $eq: ['$operatorId', '$$opId'] },
                  ],
                },
              },
            },
          ],
          as: 'operatorDetails',
        },
      },
      {
        $lookup: {
          from: 'drivers',
          let: { dId: '$driverId' },
          pipeline: [
            {
              $match: {
                $expr: {
                  $and: [
                    { $ne: ['$$dId', null] },
                    { $ne: ['$$dId', ''] },
                    { $eq: ['$driverId', '$$dId'] },
                    { $eq: ['$isDeleted', false] },
                  ],
                },
              },
            },
          ],
          as: 'driverDetails',
        },
      },
      {
        $lookup: {
          from: 'cities',
          localField: 'city',
          foreignField: 'cityId',
          as: 'cityDetails',
        },
      },
      {
        $lookup: {
          from: 'states',
          localField: 'state',
          foreignField: 'stateId',
          as: 'stateDetails',
        },
      },
      {
        $lookup: {
          from: 'vehiclefeatures',
          localField: 'vehicleId',
          foreignField: 'vehicleId',
          as: 'features',
        },
      },
      {
        $lookup: {
          from: 'vehiclefeaturelists',
          localField: 'features.featureId',
          foreignField: 'featureId',
          as: 'featureDetails',
        },
      },
      {
        $addFields: {
          features: {
            $map: {
              input: '$featureDetails',
              as: 'feature',
              in: {
                featureId: '$$feature.featureId',
                title: '$$feature.title',
                type: '$$feature.type',
                createdOn: '$$feature.createdOn',
              },
            },
          },
        },
      },
    ];

    const vehicles = await this.vehicleModel.aggregate(pipeline);

    // Generate presigned URLs for all vehicles
    const vehiclesWithPresignedUrls = await Promise.all(
      vehicles.map(async (vehicle: any) => {
        return await this.generatePresignedUrlsForVehicle(vehicle);
      })
    );

    return vehiclesWithPresignedUrls;
  }

  async updateVehicle(
    vehicleId: string,
    updateDto: UpdateVehicleDto,
    files: Express.Multer.File[],
  ) {
    const vehicle = await this.vehicleModel.findOne({
      vehicleId,
      isDeleted: false,
    });

    if (!vehicle) {
      throw new NotFoundException('Vehicle not found');
    }

    const {
      registrationNumber,
      phoneNumber,
      city,
      state,
      categoryId,
      status,
      description,
      type,
      imageId,
      price,
    } = updateDto;

    if (registrationNumber) vehicle.registrationNumber = registrationNumber;
    if (phoneNumber) vehicle.phoneNumber = phoneNumber;
    if (price) vehicle.price = price;
    if (city) vehicle.city = city;
    if (state) vehicle.state = state;
    if (categoryId) vehicle.categoryId = categoryId;
    if (status) vehicle.status = status;
    if (description) vehicle.description = description;
    if (type) vehicle.type = type;

    let updatedGallery = [...vehicle.gallery];

    if (files?.length > 0) {
      for (const file of files) {
        if (imageId && imageId.length > 0) {
          const existingImageIndex = updatedGallery.findIndex((img) =>
            imageId.includes(img.imageId),
          );

          if (existingImageIndex !== -1) {
            const oldFileUrl = updatedGallery[existingImageIndex].fileUrl;
            const newFileUrl = await this.fileUploadService.uploadFile(file);

            await this.fileUploadService.deleteFile(oldFileUrl);

            updatedGallery[existingImageIndex].fileUrl = newFileUrl;
          } else {
            const newFileUrl = await this.fileUploadService.uploadFile(file);
            updatedGallery.push({ imageId: uuid(), fileUrl: newFileUrl });
          }
        } else {
          const newFileUrl = await this.fileUploadService.uploadFile(file);
          updatedGallery.push({ imageId: uuid(), fileUrl: newFileUrl });
        }
      }
    }

    vehicle.gallery = updatedGallery;
    vehicle.modifiedOn = new Date();

    await vehicle.save();

    return {
      message: 'Vehicle updated successfully',
      vehicle,
    };
  }
}
