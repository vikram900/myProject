import { BadRequestException, HttpStatus, Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { ProviderServiceGallery,ProviderServiceGallerySchema } from 'src/app/schema';
import { CreateProviderServiceGalleryDto, paginatedDataDto, UpdateProviderServiceGalleryDto } from './dto';
import { FileUploadService, MESSAGES } from '@app/common';
import { v4 as uuid } from 'uuid';

@Injectable()
export class ProviderServiceGalleryService {

    constructor(
        @InjectModel(ProviderServiceGallery.name) private readonly ProviderServiceGalleryModel: Model<ProviderServiceGallery>,
        private readonly fileUploadService: FileUploadService,
      ) {}

    async addGallery(file: Express.Multer.File, body: CreateProviderServiceGalleryDto) {
        const url = await this.fileUploadService.uploadFile(file);

        const media = new this.ProviderServiceGalleryModel({
            serviceGalleryId:uuid(),
          image_url:url,
          isDeleted:false,
          createdOn: new Date(),
          modifiedOn: new Date(),
          ...body,
        });
        return media.save();
      }
      async updateServiceGallery(file: Express.Multer.File,id: string, model: UpdateProviderServiceGalleryDto) {


        const providerService = await this.ProviderServiceGalleryModel.findOne({
            serviceGalleryId   : id,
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
        model: UpdateProviderServiceGalleryDto,
        providerService: any
      ) {
        const {
    providerServiceId,
    description,
    sort_order
        } = model;
      
      
        if (providerServiceId) providerService.providerServiceId = providerServiceId;
        if (description) providerService.description = description;
        if (sort_order) providerService.sort_order = sort_order;
      
        // ✅ Handle thumbnail file upload if provided
        if (file) {
          const thumbnailUrl = await this.fileUploadService.uploadFile(file);
          providerService.image_url = thumbnailUrl;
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
                    { description: { $regex: search, $options: 'i' } }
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
                                    providerServiceId: 1,
                                    serviceGalleryId:1,
                                    description:1,
                                    image_url:1,
                                    sort_order:1,
                                    providerServiceDetails: 1,
                                  
                                }
                            }
                        ]
                    }
                }
            ];

            const [data] = await this.ProviderServiceGalleryModel.aggregate(pipeline).exec();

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
            const data = await this.ProviderServiceGalleryModel.findOne({
              serviceGalleryId : id,
                isDeleted: false
            });
            if (!data) {
                throw new BadRequestException('data not found');
            }
            return {
                message: "provider service  gallery fetch get successfully",
                data: data,
            }
        } catch (error) {
            throw (error)
        }
    }
}
