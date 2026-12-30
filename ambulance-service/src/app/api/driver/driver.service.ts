import { AddDriverDto, paginatedDriverDto, UpdateDriverDto, UpdateDriverDutyStatusDto } from './dto';
import {
  Login,
  Driver,
  DriverSchema,
  USER,
  Ambulance,
  Vehicle,
  RequiredDocument,
  UploadedDocument,
  DocumentFor,
  BookingDetails,
} from 'src/app/schema';
import {
  BadGatewayException,
  BadRequestException,
  Injectable,
  NotFoundException,
  HttpException,
  UnauthorizedException,
} from '@nestjs/common';
import { InjectModel, InjectConnection } from '@nestjs/mongoose';
import { Model, Connection, Types } from 'mongoose';
import { v4 as uuid } from 'uuid';
import { hashPassword, comparePassword } from '@app/common';
import { MESSAGES } from '@app/common';
import { FileUploadService } from '@app/common';
import { JwtService } from '@nestjs/jwt';
import { LoginDto } from '../operator/dto';
import { ConfigService } from '@nestjs/config';
import { roleType } from 'src/app/schema/user.schema';
const generateId=()=> new Types.ObjectId().toString()
@Injectable()
export class DriverService {
  constructor(
    @InjectModel(Driver.name) private readonly DriverModel: Model<Driver>,
    @InjectModel(Login.name) private readonly LoginModel: Model<Login>,
    @InjectModel(USER.name) private readonly UserModel: Model<USER>,
    @InjectModel(Ambulance.name) private readonly AmbulanceModel: Model<Ambulance>,
    @InjectModel(Vehicle.name) private readonly VehicleModel: Model<Vehicle>,
    @InjectModel(RequiredDocument.name) private readonly RequiredDocumentModel: Model<RequiredDocument>,
    @InjectModel(UploadedDocument.name) private readonly UploadedDocumentModel: Model<UploadedDocument>,
    @InjectModel(BookingDetails.name) private readonly BookingDetailsModel: Model<BookingDetails>,
    @InjectConnection()
    private readonly connection: Connection,
    private readonly jwtService: JwtService,
    private readonly fileUploadService: FileUploadService,
    private readonly configService: ConfigService,
  ) {}

  private getUtcTodayRange() {
    const now = new Date();
    const start = new Date(
      Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate(), 0, 0, 0, 0),
    );
    const end = new Date(
      Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate(), 23, 59, 59, 999),
    );
    return { start, end };
  }

  async getDriverTripDashboard(driverId: string) {
    const driver = await this.DriverModel.findOne({ driverId, isDeleted: false }).lean();
    if (!driver) {
      throw new NotFoundException('Driver not found');
    }

    const { start, end } = this.getUtcTodayRange();

    const base = { driverId };
    const [totalTripCount, todayTripCount, cancelledCount] = await Promise.all([
      this.BookingDetailsModel.countDocuments({
        ...base,
        status: 'completed',
      }),
      this.BookingDetailsModel.countDocuments({
        ...base,
        status: 'completed',
        updatedAt: { $gte: start, $lte: end },
      }),
      this.BookingDetailsModel.countDocuments({
        ...base,
        status: 'rejected',
      }),
    ]);

    return {
      driverId,
      totalTripCount,
      todayTripCount,
      cancelledCount,
    };
  }

  private async safeGeneratePublicUrl(fileUrl?: string | null): Promise<string | null> {
    if (!fileUrl) return null;
    try {
      return await this.fileUploadService.generatePublicUrl(fileUrl);
    } catch (error) {
      console.error(`Failed to generate public URL for file: ${fileUrl}`, error);
      return null;
    }
  }

  private async enrichGalleryPresignedUrls(
    gallery: any[] | undefined | null,
  ): Promise<any[] | undefined> {
    if (!gallery || !Array.isArray(gallery)) return gallery ?? undefined;
    return Promise.all(
      gallery.map(async (image: any) => {
        if (!image?.fileUrl) return image;
        const fileUrlPreSignedUrl = await this.safeGeneratePublicUrl(image.fileUrl);
        return { ...image, fileUrlPreSignedUrl };
      }),
    );
  }

  async createDriver(model: AddDriverDto, file?: any) {
    const session = await this.connection.startSession();
    
    try {
      const result = await session.withTransaction(async () => {
        const {
          firstName,
          lastName,
          city,
          pin,
          gender,
          state,
          pinCode,
          address,
          email,
          phoneNumber,
          operatorId,
          driverType,
        } = model;

        // Check if user already exists
        const checkUser = await this.UserModel.findOne({
          role: roleType.DRIVER,
          isDeleted: false,
          $or: [{ email }, { phoneNumber }],
        }, null, { session });
        if (checkUser) {
          throw new BadRequestException(
            'Email or phoneNumber is already in use. Please use a different email or phoneNumber.',
          );
        }

        const fileUrl: any = file
          ? await this.fileUploadService.uploadFile(file)
          : null;
        let hash = hashPassword(pin);

        // Create user record
        const userId = generateId();
        await this.UserModel.create([{
          userId,
          email,
          phoneNumber,
          password: hash,
          role: roleType.DRIVER,
          isDeleted: false,
          createdOn: new Date(),
          modifiedOn: new Date(),
        }], { session });

        // Create driver record
        const driverId = generateId();
        const payload = {
          driverId,
          userId,
          operatorId,
          firstName,
          lastName,
          email,
          profilePic: fileUrl,
          phoneNumber,
          gender,
          city,
          state,
          address,
          pinCode,
          isDeleted: false,
          driverType,
          createdOn: new Date(),
          modifiedOn: new Date(),
        };

        const data = await this.DriverModel.create([payload], { session });

        // Create login credentials
        await this.LoginModel.create([{
          loginId: generateId(),
          userId,
          driverId,
          password: hash,
          lastLogin: new Date(),
          createdOn: new Date(),
          modifiedOn: new Date(),
        }], { session });

        return data[0];
      });

      return {
        data: result,
      };
    } catch (error) {
      // Transaction will be automatically aborted by withTransaction
      throw error;
    } finally {
      await session.endSession();
    }
  }
  async Login(model: LoginDto) {
    const {
      emailOrPhone,
      password,
      lastLoginIp,
      lastLoginBrowser,
      lastLoginDevice,
    } = model;

    const user = await this.DriverModel.findOne({
      $or: [{ email: emailOrPhone }, { phoneNumber: emailOrPhone }],
    });

    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }
    const userPass = await this.LoginModel.findOne({ userId: user.driverId });

    const isPasswordValid = comparePassword(password, userPass.password);

    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const existingLogin = await this.LoginModel.findOne({
      userId: user.driverId,
    });

    existingLogin.lastLogin = new Date();
    existingLogin.lastLoginIp = lastLoginIp;
    existingLogin.lastLoginBrowser = lastLoginBrowser;
    existingLogin.lastLoginDevice = lastLoginDevice;
    existingLogin.modifiedOn = new Date();
    await existingLogin.save();

    const tokenPayload = {
      userId: user.driverId,
      email: user.email,
      roleType: 'Driver',
    };
    const jwtSecret = this.configService.get<string>('JWT_SECRET');
    const token = '';
    this.jwtService.sign(tokenPayload, { secret: jwtSecret, expiresIn: '24h' });

    return {
      token,
      user: {
        _id: user.operatorId,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        phoneNumber: user.phoneNumber,
      },
    };
  }

  async getOne(id: string) {
    try {
      const data = await this.DriverModel.findOne({
        driverId: id,
        isDeleted: false,
      });

          
      if (!data) {
        throw new BadRequestException('data not found');
      }
      // Generate profile picture URL safely
      const profilePicPreSignedUrl = await this.safeGeneratePublicUrl(data.profilePic);
      return {
        message: 'driver get successfully',
        data: {
          ...data.toObject(),
          profilePicPreSignedUrl,
        },
      };
    } catch (error) {
      throw error;
    }
  }

  async updateDriver(
    id: string,
    model: UpdateDriverDto,
    file?: Express.Multer.File,
    files?: Express.Multer.File[],
  ) {
    try {
      const driver = await this.DriverModel.findOne({
        driverId: id,
        isDeleted: false,
      });

      if (!driver) {
        throw new BadRequestException('Driver not found');
      }

      // Parse files from field names first
      const fileMap: { [key: string]: Express.Multer.File } = {};
      if (files && files.length > 0) {
        files.forEach(file => {
          if (file.fieldname) {
            fileMap[file.fieldname] = file;
          }
        });
      }

      let newProfilePicUrl: string | null = null;
      
      // Check multiple possible field names for profile picture (case-insensitive)
      const profilePicKey = Object.keys(fileMap).find(key => 
        key.toLowerCase() === 'profilepic' || 
        key.toLowerCase() === 'profile_pic'
      );
      const profilePicFile = file || 
                            fileMap['profilePic'] || 
                            fileMap['profile_pic'] || 
                            fileMap['ProfilePic'] ||
                            fileMap['PROFILEPIC'] ||
                            (profilePicKey ? fileMap[profilePicKey] : null);

      if (profilePicFile) {
        try {
          // Delete old profile picture if exists
          if (
            driver.profilePic &&
            !driver.profilePic.includes('default-profile.png')
          ) {
            try {
              await this.fileUploadService.deleteFile(driver.profilePic);
            } catch (deleteError) {
              // Log but don't fail if old file deletion fails
              console.error('Error deleting old profile picture:', deleteError);
            }
          }
          // Upload new profile picture
          newProfilePicUrl = await this.fileUploadService.uploadFile(profilePicFile);
          if (!newProfilePicUrl) {
            throw new Error('Failed to upload profile picture: Upload service returned null');
          }
        } catch (uploadError) {
          throw new BadRequestException(
            `Profile picture upload failed: ${uploadError.message || uploadError}`
          );
        }
      }

      await this.setDriver(model, driver, newProfilePicUrl || driver.profilePic);

      return { message: 'Driver updated successfully' };
    } catch (error) {
      // Return proper error message
      if (error instanceof BadRequestException) {
        throw error;
      }
      throw new BadRequestException(
        `Failed to update driver: ${error.message || error}`
      );
    }
  }

  async setDriver(
    model: UpdateDriverDto,
    driver: any,
    newProfilePicUrl: string,
  ) {
    const { phoneNumber, city, state, email, firstName, lastName, address, pinCode, isOnDuty ,status} = model;
    if (phoneNumber) {
      driver.phoneNumber = phoneNumber;
    }
    if (city) {
      driver.city = city;
    }
    if (state) {
      driver.state = state;
    }
    if (email) {
      driver.email = email;
    }
    if (firstName) {
      driver.firstName = firstName;
    }
    if (lastName) {
      driver.lastName = lastName;
    }
    if (address !== undefined) {
      driver.address = address;
    }
    if (pinCode !== undefined) {
      driver.pinCode = pinCode;
    }
    if (isOnDuty !== undefined) {
      driver.isOnDuty = isOnDuty;
    }
    if (newProfilePicUrl !== null && newProfilePicUrl !== undefined) {
      driver.profilePic = newProfilePicUrl;
    }
    if (status !== undefined) {
      driver.status = status;
    }

    driver.modifiedOn = new Date();

    await driver.save();
    return driver;
  }

  async getOperatorDriver(id: string) {
    try {
      const data = await this.DriverModel.find({
        operatorId: id,
        isDeleted: false,
      });
      if (!data) {
        throw new BadRequestException('data not found');
      }
      return {
        message: ' get successfully',
        data: data,
      };
    } catch (error) {
      throw error;
    }
  }

  async getOperatorIdByUserId(userId: string) {
    // Used when auth token belongs to a driver (token has `userId` but no `operatorId`).
    const driver = await this.DriverModel.findOne(
      { userId, isDeleted: false },
      { operatorId: 1 },
    );

    if (!driver?.operatorId) {
      throw new BadRequestException('Operator ID not found for this driver');
    }

    return driver.operatorId;
  }

  // async driverList(query: paginatedDriverDto) {
  //   let { pageNumber, pageSize } = query;
  //   const { search } = query;

  //   const pipeline = [];

  //   // Set default values and validate pagination parameters
  //   pageNumber = pageNumber ? Number(pageNumber) : 1;
  //   pageSize = pageSize ? Number(pageSize) : 10;

  //   // Ensure pageNumber and pageSize are valid positive numbers
  //   if (isNaN(pageNumber) || pageNumber < 1) {
  //     pageNumber = 1;
  //   }
  //   if (isNaN(pageSize) || pageSize < 1) {
  //     pageSize = 10;
  //   }

  //   const skip = (pageNumber - 1) * pageSize;
  //   const $match = { isDeleted: false };

  //   if (search) {
  //     $match['$or'] = [
  //       {
  //         firstName: { $regex: `.*${search}.*`, $options: 'i' },
  //       },
  //       {
  //         lastName: { $regex: `.*${search}.*`, $options: 'i' },
  //       },
  //     ];
  //   }

  //   pipeline.push({ $match });

  //   pipeline.push({ $sort: { createdOn: -1 } });

  //   pipeline.push(
  //     // {
  //     //     $lookup: {
  //     //         from: 'drivers',
  //     //         localField: 'driverId',
  //     //         foreignField: 'driverId',
  //     //         as: 'driverDetails',
  //     //     },
  //     // },
  //     // {
  //     //     $unwind: {
  //     //         path: '$driverDetails',
  //     //         preserveNullAndEmptyArrays: true,
  //     //     },
  //     // },
  //     {
  //       $lookup: {
  //         from: 'operators',
  //         localField: 'operatorId',
  //         foreignField: 'operatorId',
  //         as: 'operatorDetails',
  //       },
  //     },
  //     {
  //       $unwind: {
  //         path: '$operatorDetails',
  //         preserveNullAndEmptyArrays: true,
  //       },
  //     },
  //     {
  //       $facet: {
  //         total: [{ $count: 'count' }],
  //         data: [
  //           { $skip: skip },
  //           { $limit: pageSize },
  //           {
  //             $project: {
  //               _id: 1,
  //               driverId: 1,
  //               firstName: 1,
  //               lastName: 1,
  //               profilePic: 1,
  //               email: 1,
  //               address: 1,
  //               operatorDetails: {
  //                 _id: 1,
  //                 firstName: 1,
  //                 lastName: 1,
  //                 profilePic: 1,
  //               },
  //             },
  //           },
  //         ],
  //       },
  //     },
  //   );

  //   const [data] = await this.DriverModel.aggregate(pipeline);

  //   const result = {
  //     count: data?.total?.[0]?.count || 0,
  //     items: data?.data || [],
  //   };

  //   return result;
  // }

  async driverList(query: paginatedDriverDto, operatorId?: string) {
    let { pageNumber, pageSize } = query;
    const { search, driverType } = query;
    const normalizedSearch = (search || '').trim().toLowerCase();
  
    const pipeline = [];
  
    // Set default values
    pageNumber = pageNumber ? Number(pageNumber) : 1;
    pageSize = pageSize ? Number(pageSize) : 10;
  
    if (isNaN(pageNumber) || pageNumber < 1) pageNumber = 1;
    if (isNaN(pageSize) || pageSize < 1) pageSize = 10;
  
    const skip = (pageNumber - 1) * pageSize;
    const $match: any = { isDeleted: false };

    // Filter by operatorId - required for operator-based filtering
    if (operatorId) {
      $match.operatorId = operatorId;
    } else {
      // If no operatorId provided, return empty result to prevent unauthorized access
      return {
        count: 0,
        items: []
      };
    }

    // Filter by driverType if provided
    if (driverType) {
      $match.driverType = driverType;
    }
  
    pipeline.push({ $match });
    pipeline.push({ $sort: { createdOn: -1 } });
  
    pipeline.push(
      // driver.city / driver.state store cityId / stateId (same as vehicle list)
      {
        $lookup: {
          from: 'cities',
          localField: 'city',
          foreignField: 'cityId',
          as: 'cityDetails',
        },
      },
      {
        $unwind: {
          path: '$cityDetails',
          preserveNullAndEmptyArrays: true,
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
        $unwind: {
          path: '$stateDetails',
          preserveNullAndEmptyArrays: true,
        },
      },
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
      // Lookup LiveLocation for ambulance_driver to get ambulanceId
      {
        $lookup: {
          from: 'livelocations',
          let: { driverId: '$driverId' },
          pipeline: [
            {
              $match: {
                $expr: {
                  $and: [
                    { $eq: ['$driverId', '$$driverId'] },
                    { $ne: ['$ambulanceId', ''] },
                    { $ne: ['$ambulanceId', null] },
                    { $eq: ['$isDeleted', false] }
                  ]
                }
              }
            },
            { $sort: { createdOn: -1 } },
            { $limit: 1 }
          ],
          as: 'liveLocationDetails',
        },
      },
      {
        $unwind: {
          path: '$liveLocationDetails',
          preserveNullAndEmptyArrays: true,
        },
      },
      // Lookup Ambulance for ambulance_driver
      {
        $lookup: {
          from: 'ambulances',
          let: { ambulanceId: '$liveLocationDetails.ambulanceId' },
          pipeline: [
            {
              $match: {
                $expr: {
                  $and: [
                    { $eq: ['$ambulanceId', '$$ambulanceId'] },
                    { $eq: ['$isDeleted', false] }
                  ]
                }
              }
            }
          ],
          as: 'ambulanceDetails',
        },
      },
      {
        $unwind: {
          path: '$ambulanceDetails',
          preserveNullAndEmptyArrays: true,
        },
      },
      // Lookup Vehicle for rider
      {
        $lookup: {
          from: 'vehicles',
          let: { driverId: '$driverId' },
          pipeline: [
            {
              $match: {
                $expr: {
                  $and: [
                    { $eq: ['$driverId', '$$driverId'] },
                    { $eq: ['$isDeleted', false] }
                  ]
                }
              }
            },
            { $sort: { createdOn: -1 } },
            { $limit: 1 }
          ],
          as: 'vehicleDetails',
        },
      },
      {
        $unwind: {
          path: '$vehicleDetails',
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $facet: {
          total: [{ $count: 'count' }],
          data: (() => {
            const stages: any[] = [];
            if (!normalizedSearch) {
              stages.push({ $skip: skip }, { $limit: pageSize });
            }
            // Non-empty subpipeline (MongoDB requires at least one stage in $facet branches)
            stages.push({ $match: {} });
            return stages;
          })(),
        },
      },
    );
  
    const [data] = await this.DriverModel.aggregate(pipeline);
  
    const rawItems = data?.data || [];
    const searchedItems = normalizedSearch
      ? rawItems.filter((item) =>
          JSON.stringify(item).toLowerCase().includes(normalizedSearch),
        )
      : rawItems;

    const paginatedItems = normalizedSearch
      ? searchedItems.slice(skip, skip + pageSize)
      : searchedItems;

    const result = {
      count: normalizedSearch ? searchedItems.length : data?.total?.[0]?.count || 0,
      items: paginatedItems,
    };

    const requiredDriverDocs = await this.RequiredDocumentModel.find({
      documentFor: DocumentFor.DRIVER,
      isDeleted: false,
      isMandatory: true,
    })
      .select('requiredDocumentId requiresBothSides')
      .lean();
    const requiredDriverDocIds = requiredDriverDocs
      .map((doc: any) => doc.requiredDocumentId as string)
      .filter((id) => Boolean(id));
    const requiredDocMap = new Map(
      requiredDriverDocs.map((doc: any) => [doc.requiredDocumentId as string, doc] as const),
    );
    const driverIds = result.items.map((item: any) => item.driverId).filter((id: string) => Boolean(id));

    const uploadedDriverDocs =
      requiredDriverDocIds.length && driverIds.length
        ? await this.UploadedDocumentModel.find({
            ownerType: DocumentFor.DRIVER,
            ownerId: { $in: driverIds },
            isDeleted: false,
            requiredDocumentId: { $in: requiredDriverDocIds },
          })
            .select('ownerId requiredDocumentId documentImage documentImageBack')
            .lean()
        : [];

    const uploadedByDriver = new Map<string, Map<string, any>>();
    for (const doc of uploadedDriverDocs as any[]) {
      if (!doc.ownerId || !doc.requiredDocumentId) continue;
      if (!uploadedByDriver.has(doc.ownerId)) {
        uploadedByDriver.set(doc.ownerId, new Map());
      }
      uploadedByDriver.get(doc.ownerId)!.set(doc.requiredDocumentId, doc);
    }

    const itemsWithUrls = await Promise.all(
      result.items.map(async (driver: any) => {
        const profilePicPreSignedUrl = await this.safeGeneratePublicUrl(driver.profilePic);
        const operatorProfilePicPreSignedUrl = await this.safeGeneratePublicUrl(
          driver?.operatorDetails?.profilePic,
        );
        const resolvedProfilePic = profilePicPreSignedUrl || driver.profilePic || null;

        let ambulanceDetails = driver.ambulanceDetails;
        if (ambulanceDetails?.gallery?.length) {
          ambulanceDetails = {
            ...ambulanceDetails,
            gallery: await this.enrichGalleryPresignedUrls(ambulanceDetails.gallery),
          };
        }

        let vehicleDetails = driver.vehicleDetails;
        if (vehicleDetails?.gallery?.length) {
          vehicleDetails = {
            ...vehicleDetails,
            gallery: await this.enrichGalleryPresignedUrls(vehicleDetails.gallery),
          };
        }

        let isDocumentCompleted = true;
        if (requiredDriverDocIds.length > 0) {
          const driverUploaded = uploadedByDriver.get(driver.driverId) ?? new Map<string, any>();
          for (const requiredDocId of requiredDriverDocIds) {
            const requiredDoc = requiredDocMap.get(requiredDocId);
            const uploaded = driverUploaded.get(requiredDocId);
            const hasFront = Boolean(uploaded?.documentImage);
            const hasBack = requiredDoc?.requiresBothSides ? Boolean(uploaded?.documentImageBack) : true;
            if (!hasFront || !hasBack) {
              isDocumentCompleted = false;
              break;
            }
          }
        }

        return {
          ...driver,
          isDocumentCompleted,
          ambulanceDetails,
          vehicleDetails,
          profilePicKey: driver.profilePic || null,
          profilePic: resolvedProfilePic,
          profilePicPreSignedUrl,
          preassignedUrl: profilePicPreSignedUrl,
          preassignredUrl: profilePicPreSignedUrl,
          operatorDetails: driver?.operatorDetails
            ? {
                ...driver.operatorDetails,
                profilePicKey: driver.operatorDetails.profilePic || null,
                profilePic: operatorProfilePicPreSignedUrl || driver.operatorDetails.profilePic || null,
                profilePicPreSignedUrl: operatorProfilePicPreSignedUrl,
              }
            : driver?.operatorDetails,
        };
      }),
    );
  
    return {
      message: 'Driver list fetched successfully',
      count: result.count,
      data: itemsWithUrls,
    };
  }

  async deleteDriver(id: string) {
    try {
      const driver = await this.DriverModel.findOne({
        driverId: id,
        isDeleted: false,
      });

      if (!driver) {
        throw new BadRequestException('Driver not found or already deleted');
      }

      // Soft delete - set isDeleted flag
      const deletedDriver = await this.DriverModel.findOneAndUpdate(
        { driverId: id },
        {
          $set: {
            isDeleted: true,
            modifiedOn: new Date()
          }
        },
        { new: true }
      );

      // Soft delete linked user record as well
      if (driver.userId) {
        await this.UserModel.updateOne(
          { userId: driver.userId, isDeleted: false },
          {
            $set: {
              isDeleted: true,
              modifiedOn: new Date(),
            },
          },
        );
      }

      // Also delete profile picture if exists
      if (driver.profilePic && !driver.profilePic.includes('default-profile.png')) {
        try {
          await this.fileUploadService.deleteFile(driver.profilePic);
        } catch (error) {
          console.error('Failed to delete driver profile picture:', error);
        }
      }

      return {
        message: 'Driver deleted successfully',
        data: deletedDriver
      };
    } catch (error) {
      if (error instanceof BadRequestException) {
        throw error;
      }
      throw new BadRequestException(`Failed to delete driver: ${error.message}`);
    }
  }

  async updateDriverDutyStatus(id: string, isOnDuty: boolean) {
    try {
      const driver = await this.DriverModel.findOne({
        driverId: id,
        isDeleted: false,
      });

      if (!driver) {
        throw new NotFoundException('Driver not found');
      }

      driver.isOnDuty = isOnDuty;
      driver.modifiedOn = new Date();
      await driver.save();

      return {
        message: 'Driver duty status updated successfully',
        data: {
          driverId: driver.driverId,
          isOnDuty: driver.isOnDuty,
        },
      };
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new BadRequestException(`Failed to update driver duty status: ${error.message}`);
    }
  }
  
}
