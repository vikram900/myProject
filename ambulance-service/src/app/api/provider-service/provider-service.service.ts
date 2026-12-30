import { BadRequestException, HttpStatus, Injectable, InternalServerErrorException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { ProviderServiceSchema,ProviderService ,ProviderServiceGuide} from 'src/app/schema';
import { CreateProviderServiceDto, CreateServiceGuideDto, paginatedDataDto, RESOURCETYPE, UpdateProviderServiceDto } from './dto';
import { FileUploadService, MESSAGES } from '@app/common';
import { v4 as uuid } from 'uuid';

@Injectable()
export class ProviderServiceService {

    constructor(
        @InjectModel(ProviderService.name) private readonly ProviderServiceModel: Model<ProviderService>,
        @InjectModel(ProviderServiceGuide.name) private readonly ProviderServiceGuideModel: Model<ProviderServiceGuide>,
        private readonly fileUploadService: FileUploadService,
      ) {}
    
      async addProviderService(file: Express.Multer.File, body: CreateProviderServiceDto) {
        const url = await this.fileUploadService.uploadFile(file);
        let slug = body.slug || body.service_name.replace(/\s+/g, '-').toLowerCase();

        const media = new this.ProviderServiceModel({
          thumbnail:url,
          providerServiceId:uuid(),
          isDeleted:false,
          createdOn: new Date(),
          modifiedOn: new Date(),
          slug:slug,
          ...body,
        });
        return media.save();
      }

      async updateProviderService(file: Express.Multer.File,id: string, model: UpdateProviderServiceDto) {


        const providerService = await this.ProviderServiceModel.findOne({
          providerServiceId: id,
          isDeleted: false,
        });
      
        if (!providerService) {
          throw new BadRequestException(MESSAGES.NOT_FOUND);
        }
      
      
      
      
        await this.setProviderService(file,model, providerService);
        return {
          statusCode: HttpStatus.OK,
          message: MESSAGES.UPDATED,
          data: providerService,
        };
      }
      
      async setProviderService(
        file: Express.Multer.File,
        model: UpdateProviderServiceDto,
        providerService: any
      ) {
        const {
          status,
          service_name,
          duration_minutes,
          service_mode,
          price_type,
          price,
          discount_price,
          currency,
          video_overview,
        } = model;
      
        if (status) providerService.status = status;
      
        if (service_name) {
          providerService.service_name = service_name;
          providerService.slug = service_name.replace(/\s+/g, '-').toLowerCase();
        }
      
        if (duration_minutes) providerService.duration_minutes = duration_minutes;
        if (service_mode) providerService.service_mode = service_mode;
        if (price_type) providerService.price_type = price_type;
        if (price) providerService.price = price;
        if (discount_price) providerService.discount_price = discount_price;
        if (currency) providerService.currency = currency;
      
        if (video_overview) providerService.video_overview = video_overview;
      
        // ✅ Handle thumbnail file upload if provided
        if (file) {
          const thumbnailUrl = await this.fileUploadService.uploadFile(file);
          providerService.thumbnail = thumbnailUrl;
        }
      
        providerService.modifiedOn = new Date();
        await providerService.save();
        return providerService;
      }
      

    async getList(query: paginatedDataDto) {
        try {
            let { page_number, page_size, search } = query;
            page_number = Math.max(1, Number(page_number));
            page_size = Math.max(1, Number(page_size));

            const skip = (page_number - 1) * page_size;
            const matchQuery: any = { isDeleted: false };

            if (search) {
                matchQuery.$or = [
                    // { type: { $regex: search, $options: 'i' } },
                    { service_name: { $regex: search, $options: 'i' } }
                ];
            }

            const pipeline: any = [
                { $match: matchQuery },
                { $sort: { createdOn: -1 } },
                {
                    $lookup: {
                        from: 'medicalproviders',
                        localField: 'providerId',
                        foreignField: 'providerId',
                        as: 'providerDetails'
                    }
                },
                { $unwind: { path: '$providerDetails', preserveNullAndEmptyArrays: true } },
                
                {
                    $facet: {
                        total: [{ $count: 'count' }],
                        data: [
                            { $skip: skip },
                            { $limit: page_size },
                            {
                                $project: {
                                    _id: 0,
                                    providerServiceId: 1,
                                    providerId: 1,
                                    service_name: 1,
                                    duration_minutes: 1,
                                    service_mode: 1,
                                    price_type: 1,
                                    price: 1,
                                    discount_price: 1,
                                    currency: 1,
                                    rental_period: 1,
                                    providerDetails: 1,
                                  
                                }
                            }
                        ]
                    }
                }
            ];

            const [data] = await this.ProviderServiceModel.aggregate(pipeline).exec();

            return {
                totalRecords: data?.total?.[0]?.count || 0,
                page_number,
                page_size,
                totalPages: Math.ceil((data?.total?.[0]?.count || 0) / page_size),
                data: data?.data || []
            };
        } catch (error) {
            throw new Error(`Error fetching location list: ${error.message}`);
        }
    }

    async getOne(id: string) {
        try {
            const data = await this.ProviderServiceModel.findOne({
              providerServiceId : id,
                isDeleted: false
            });
            if (!data) {
                throw new BadRequestException('data not found');
            }
            return {
                message: "provider service fetch get successfully",
                data: data,
            }
        } catch (error) {
            throw (error)
        }
    }


    
    async addServiceGuide(file: Express.Multer.File, body: CreateServiceGuideDto) {
      const {resource_type,resource_description,providerServiceId} = body
      const resource_url = await this.fileUploadService.uploadFile(file);

      const media = new this.ProviderServiceGuideModel({
        
        guideId:uuid(),
        providerServiceId,
        resource_type,
        resource_url,
        resource_description,
        isDeleted:false,
        createdOn: new Date(),
        modifiedOn: new Date()
      });
      return media.save();
    }

    // async addServiceGuide(file: Express.Multer.File, body: CreateServiceGuideDto) {
    //   const {
    //     resource_type = RESOURCETYPE.URL,
    //     resource_description,
    //     providerServiceId,
    //     resource_url,
    //   } = body;
    
    //   let finalUrl = resource_url;
    
    //   // If the resource type is FILE, upload the file
    //   if (resource_type === RESOURCETYPE.FILE) {
    //     if (!file) {
    //       throw new BadRequestException('File is required for resource_type "FILE"');
    //     }
    
    //     finalUrl = await this.fileUploadService.uploadFile(file);
    //   }
    
    //   const guide = new this.ProviderServiceModel({
    //     guideId: uuid(),
    //     providerServiceId,
    //     resource_type,
    //     resource_url: finalUrl,
    //     resource_description,
    //     isDeleted: false,
    //     createdOn: new Date(),
    //     modifiedOn: new Date(),
    //   });
    
    //   return guide.save();
    // }

    async getListGuide(query: paginatedDataDto) {
      try {
          let { page_number, page_size, search } = query;
          page_number = Math.max(1, Number(page_number));
          page_size = Math.max(1, Number(page_size));

          const skip = (page_number - 1) * page_size;
          const matchQuery: any = { isDeleted: false };

          if (search) {
              matchQuery.$or = [
                  // { type: { $regex: search, $options: 'i' } },
                  { service_name: { $regex: search, $options: 'i' } }
              ];
          }

          const pipeline: any = [
              { $match: matchQuery },
              { $sort: { createdOn: -1 } },
              {
                  $lookup: {
                      from: 'providerservices',
                      localField: 'providerServiceId',
                      foreignField: 'providerServiceId',
                      as: 'providerServiceDetails'
                  }
              },
              { $unwind: { path: '$providerServiceDetails', preserveNullAndEmptyArrays: true } },
              
              {
                  $facet: {
                      total: [{ $count: 'count' }],
                      data: [
                          { $skip: skip },
                          { $limit: page_size },
                          {
                              $project: {
                                  _id: 0,
                                  guideId: 1,
                                  resource_type:1,
                                  resource_description:1,
                                  resource_url:1,
                                  providerServiceDetails: 1,
                                
                              }
                          }
                      ]
                  }
              }
          ];

          const [data] = await this.ProviderServiceGuideModel.aggregate(pipeline).exec();

          return {
              totalRecords: data?.total?.[0]?.count || 0,
              page_number,
              page_size,
              totalPages: Math.ceil((data?.total?.[0]?.count || 0) / page_size),
              data: data?.data || []
          };
      } catch (error) {
          throw new Error(`Error fetching location list: ${error.message}`);
      }
  }
    
  async deleteServiceGuide(id: string) {
    try {
      const updated = await this.ProviderServiceGuideModel.findOneAndUpdate(
        { guideId: id },
        { isDeleted: true, modifiedOn: new Date() },
        { new: true }
      ).lean();
  
      if (!updated) {
        throw new BadRequestException(` service guide with ID ${id} not found.`);
      }
  
      return {
        message: 'service guide deleted successfully',
        data: updated,
      };
    } catch (error) {
      throw new InternalServerErrorException(`Failed to delete service guide: ${error.message}`);
    }
  }
}
