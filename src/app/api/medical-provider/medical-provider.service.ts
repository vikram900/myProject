import { BadRequestException, HttpStatus, Injectable, InternalServerErrorException, NotFoundException } from '@nestjs/common';
import { InjectModel, InjectConnection } from '@nestjs/mongoose';
import { Model, Connection } from 'mongoose';
import { v4 as uuid } from 'uuid';
import { CreateMedicalProviderTypeDto,paginatedDataDto, UpdateMedicalProviderDto } from './dto';
import { MedicalProviderTypes,MedicalProvider, Login, USER, roleType } from 'src/app/schema';
import { FileUploadService, hashPassword } from '@app/common';
import { CreateMedicalProviderDto } from './dto';
import { UpdateMedicalProviderTypeDto } from './dto';
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class MedicalProviderService {
  constructor(
    @InjectModel(MedicalProviderTypes.name)
    private readonly medicalProviderTypes: Model<MedicalProviderTypes>,
    @InjectModel(MedicalProvider.name)
    private readonly medicalProvider: Model<MedicalProvider>,
    private readonly fileUploadService: FileUploadService,
    @InjectModel(Login.name) private readonly LoginModel: Model<Login>,
    @InjectModel(USER.name) private readonly UserModel: Model<USER>,
    @InjectConnection()
    private readonly connection: Connection,
  ) {}

  async uploadMedicalType(file: Express.Multer.File, body: CreateMedicalProviderTypeDto) {
    const { name, description ,thumbnail} = body;
    let slug = name.replace(/ /g, '-').toLocaleLowerCase();

    // Upload the file to S3 inside 'images/roles/' folder with fixed name
    const key = `images/roles/${slug}.png`;
   const url =  await this.fileUploadService.uploadWithFixedKey(file, slug); // This will upload & overwrite if same

    const medicalType = new this.medicalProviderTypes({
      medicalProviderTypeId: uuid(),
      name,
      slug,
      description,
      thumbnail:url,
      status: 'pending',
    });

    return medicalType.save();
  }


  async createMedicalProvider(body: CreateMedicalProviderDto, file?: Express.Multer.File) {
    const session = await this.connection.startSession();
    
    try {
      const result = await session.withTransaction(async () => {
        const { full_name, gender, provider_type_id, qualification, experience_years, languages, specialization, bio, phone_number, email, clinic_name, location, status,licence,password } = body;

        // Check if user already exists
        const checkUser = await this.UserModel.findOne({
          $or: [{ email: email }, { phoneNumber:phone_number }],
        }, null, { session });
        if (checkUser) {
          throw new BadRequestException(
            'Email or phoneNumber is already in use. Please use a different email or phoneNumber.',
          );
        }
        
        let photo_url = body.photo_url;
        let slugg = full_name.replace(/ /g, '-').toLocaleLowerCase();
        if (file) {
          photo_url = await this.fileUploadService.uploadFile(file);
        }

        let hash = hashPassword(password);

        // Create user record
        const userId = uuid();
        await this.UserModel.create([{
          userId,
          email,
          phoneNumber:phone_number,
          password: hash,
          role: roleType.PROVIDER,
          isDeleted: false,
          createdOn: new Date(),
          modifiedOn: new Date(),
        }], { session });

        // Create medical provider record
        const medicalProvider = new this.medicalProvider({
          providerId: uuid(),
          userId,
          full_name,
          slug:slugg,
          gender,
          provider_type_id,
          qualification,
          experience_years,
          languages,
          specialization,
          licence,
          bio,
          photo_url,
          phone_number,
          email,
          clinic_name,
          location,
          status,
          isDeleted: false,
          createdOn: new Date(),
          modifiedOn: new Date(),
        });

        // Create login credentials
        await this.LoginModel.create([{
          loginId: uuid(),
          userId,
          password: hash,
          lastLogin: new Date(),
          createdOn: new Date(),
          modifiedOn: new Date(),
        }], { session });
        
        return medicalProvider.save({ session });
      });

      return result;
    } catch (error) {
      // Transaction will be automatically aborted by withTransaction
      throw error;
    } finally {
      await session.endSession();
    }
  }

  async getAllMedicalProviderTypes(query: paginatedDataDto) {
    try {
      let { page_number = 1, page_size = 10, search } = query;
      page_number = Math.max(1, Number(page_number));
      page_size = Math.max(1, Number(page_size));
  
      const skip = (page_number - 1) * page_size;
  
      const match: any = {};
      if (search) {
        match.$or = [
          { name: { $regex: search, $options: 'i' } }, // or use relevant searchable fields
          { description: { $regex: search, $options: 'i' } },
        ];
      }
  
      const total = await this.medicalProviderTypes.countDocuments(match);
      const data = await this.medicalProviderTypes
        .find(match)
        .skip(skip)
        .limit(page_size)
        .sort({ createdOn: -1 }) // optional sort
        .lean();
  
      return {
        totalRecords: total,
        totalPages: Math.ceil(total / page_size),
        page_number,
        page_size,
        data,
      };
    } catch (error) {
      throw new Error(`Failed to fetch provider types: ${error.message}`);
    }
  }
  
  async getMedicalProviderTypeById(id: string) {
    
    try {
      const data = await this.medicalProviderTypes.findOne({
        medicalProviderTypeId: id,
      }).select('-_id -__v').lean(); // Removes MongoDB _id and __v from result
  
      if (!data) {
        throw new NotFoundException('Medical provider type not found');
      }
  
      return {
        message: 'Medical provider type fetched successfully',
        data,
      };
    } catch (error) {
      throw new InternalServerErrorException(error.message || 'Error fetching provider type');
    }
  }
  
  async updateMedicalProviderTypes(
    id: string,
    file: Express.Multer.File,
    dto: UpdateMedicalProviderTypeDto,
  ) {
    try {
      const provider = await this.medicalProviderTypes.findOne({
        medicalProviderTypeId: id,
        isDeleted: { $ne: true },
      });
  
      if (!provider) {
        throw new NotFoundException('Medical provider type not found');
      }
  
      await this.setMedicalProviderTypes(dto, provider, file);
  
      return {
        statusCode: HttpStatus.OK,
        message: 'Medical provider types updated successfully',
        data: provider,
      };
    } catch (error) {
      throw new InternalServerErrorException(error.message || 'Update failed');
    }
  }
  
  async setMedicalProviderTypes(
    dto: UpdateMedicalProviderTypeDto,
    provider: any,
    file?: Express.Multer.File,
  ) {
    const {
      name,description,thumbnail
    } = dto;
  
    if (name) {
      provider.name = name;
      provider.slug = name.replace(/ /g, '-').toLocaleLowerCase(); // ✅ update slug when full_name changes
    }

    if (description) {
      provider.description = description;
    }
    
  
    if (file) {
      let slug = provider.slug
      const photoUrl = await this.fileUploadService.uploadWithFixedKey(file,slug);
      provider.thumbnail = photoUrl;
    }
  
    provider.modifiedOn = new Date();
    await provider.save();
  
    return provider;
  }

  async getAllMedicalProviders(query: paginatedDataDto) {
    try {
      let { page_number = 1, page_size = 10, search } = query;
      page_number = Math.max(1, Number(page_number));
      page_size = Math.max(1, Number(page_size));
  
      const skip = (page_number - 1) * page_size;
  
      const match: any = { isDeleted: { $ne: true } };
      if (search) {
        match.$or = [
          { full_name: { $regex: search, $options: 'i' } },
          { gender: { $regex: search, $options: 'i' } },
        ];
      }
  
      const pipeline: any = [
        { $match: match },
        { $sort: { createdOn: -1 } },
  
        // 👇 Lookup medical provider type details
        {
          $lookup: {
            from: 'medicalprovidertypes', // name of the collection in MongoDB
            localField: 'medicalProviderTypeId',
            foreignField: 'provider_type_id',
            as: 'medicalProviderTypeDetails',
          },
        },
        {
          $unwind: {
            path: '$medicalProviderTypeDetails',
            preserveNullAndEmptyArrays: true,
          },
        },
  
        {
          $facet: {
            total: [{ $count: 'count' }],
            data: [
              { $skip: skip },
              { $limit: page_size },
              {
                $project: {
                  _id: 0,
                  providerId: 1,
                  full_name: 1,
                  gender: 1,
                  mobile: 1,
                  email: 1,
                  createdOn: 1,
                  medicalProviderTypeDetails: 1,
                },
              },
            ],
          },
        },
      ];
  
      const [result] = await this.medicalProvider.aggregate(pipeline).exec();
  
      return {
        totalRecords: result?.total?.[0]?.count || 0,
        totalPages: Math.ceil((result?.total?.[0]?.count || 0) / page_size),
        page_number,
        page_size,
        data: result?.data || [],
      };
    } catch (error) {
      throw new Error(`Failed to fetch medical providers: ${error.message}`);
    }
  }
  
  

  async getMedicalProviderById(id: string) {
    try {
      const [data] = await this.medicalProvider.aggregate([
        {
          $match: {
            providerId: id,
            isDeleted: { $ne: true },
          },
        },
        {
          $lookup: {
            from: 'medicalprovidertypes', // name of the collection in MongoDB
            localField: 'medicalProviderTypeId',
            foreignField: 'provider_type_id',
            as: 'medicalProviderTypeDetails',
          },
        },
        {
          $unwind: {
            path: '$medicalProviderTypeDetails',
            preserveNullAndEmptyArrays: true,
          },
        },
        {
          $project: {
            _id: 0,
            medicalProviderId: 1,
            full_name: 1,
            email: 1,
            mobile: 1,
            gender: 1,
            createdOn: 1,
            medicalProviderTypeDetails: 1,
            // Add other fields you want to return
          },
        },
      ]).exec();
  
      if (!data) {
        throw new NotFoundException('Medical provider not found');
      }
  
      return {
        message: 'Medical provider fetched successfully',
        data,
      };
    } catch (error) {
      throw new InternalServerErrorException(error.message || 'Error fetching provider');
    }
  }
  

  async updateMedicalProvider(
    id: string,
    file: Express.Multer.File,
    dto: UpdateMedicalProviderDto,
  ) {
    try {
      const provider = await this.medicalProvider.findOne({
        providerId: id,
        isDeleted: { $ne: true },
      });
  
      if (!provider) {
        throw new NotFoundException('Medical provider not found');
      }
  
      await this.setMedicalProvider(dto, provider, file);
  
      return {
        statusCode: HttpStatus.OK,
        message: 'Medical provider updated successfully',
        data: provider,
      };
    } catch (error) {
      throw new InternalServerErrorException(error.message || 'Update failed');
    }
  }
  
  async setMedicalProvider(
    dto: UpdateMedicalProviderDto,
    provider: any,
    file?: Express.Multer.File,
  ) {
    const {
      full_name,
      gender,
      provider_type_id,
      qualification,
      experience_years,
      languages,
      specialization,
      bio,
      phone_number,
      email,
      clinic_name,
      location,
      status,
    } = dto;
  
    if (full_name) {
      provider.full_name = full_name;
      provider.slug = full_name.replace(/\s+/g, '-').toLowerCase(); // ✅ update slug when full_name changes
    }
    if (gender) provider.gender = gender;
    if (provider_type_id) provider.provider_type_id = provider_type_id;
    if (qualification) provider.qualification = qualification;
    if (experience_years !== undefined) provider.experience_years = experience_years;
    if (languages) provider.languages = languages;
    if (specialization) provider.specialization = specialization;
    if (bio) provider.bio = bio;
    if (phone_number) provider.phone_number = phone_number;
    if (email) provider.email = email;
    if (clinic_name) provider.clinic_name = clinic_name;
    if (location) provider.location = location;
    if (status) provider.status = status;
  
    if (file) {
      const photoUrl = await this.fileUploadService.uploadFile(file);
      provider.photo_url = photoUrl;
    }
  
    provider.modifiedOn = new Date();
    await provider.save();
  
    return provider;
  }
  
  

  async deleteMedicalProvider(id: string) {
    return this.medicalProvider.findOneAndUpdate(
      { providerId: id },
      { isDeleted: true, modifiedOn: new Date() },
      { new: true }
    ).lean();
  }
  async deleteMedicalProviderType(id: string) {
    return this.medicalProviderTypes.findOneAndUpdate(
      { medicalProviderTypeId: id },
      { isDeleted: true, modifiedOn: new Date() },
      { new: true }
    ).lean();
  }
}
