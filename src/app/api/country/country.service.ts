import { BadGatewayException, BadRequestException, Injectable, NotFoundException, HttpException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { v4 as uuid } from 'uuid';
import { CountryListQueryDto } from './dto';
import { Countries,CountrySchema } from 'src/app/schema';

@Injectable()
export class CountryService {
 constructor(
        @InjectModel(Countries.name) private readonly countryModel: Model<Countries>,
       
) { }



    async countryList(query: CountryListQueryDto) {
            let { pageNumber, pageSize } = query;
            const { search } = query;
        
            const pipeline = [];
        
            pageNumber = Number(pageNumber);
            pageSize = Number(pageSize);
        
            const skip = (pageNumber - 1) * pageSize;
            const $match = { isDeleted: false };
        
            if (search) {
                $match['$or'] = [
                    {
                        countryName: { $regex: `.*${search}.*`, $options: 'i' },
                    },
                    
                ];
            }
        
            pipeline.push({ $match });
        
            pipeline.push({ $sort: { createdOn: -1 } });
    
           
        
            pipeline.push({
                $facet: {
                  total: [{ $count: 'count' }],
                  data: [
                    { $skip: skip },
                    { $limit: pageSize },
                    { $project: {
                      countryName:1,
                      countryId:1
                    } }, 
                  ],
                },
              });
          
              pipeline.push({ $unwind: { path: '$total', preserveNullAndEmptyArrays: true } });
        
            const [data] = await this.countryModel.aggregate(pipeline);
        
            const result = {
                count: data?.total?.[0]?.count || 0,
                items: data?.data || [],
            };
        
            return result;
        }
}
