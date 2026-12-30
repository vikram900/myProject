import { BadGatewayException, BadRequestException, Injectable, NotFoundException, HttpException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { v4 as uuid } from 'uuid';
import { CityGetListDto } from './dto';
import { Cities,CitySchema } from 'src/app/schema';

@Injectable()
export class CityService {

     constructor(
            @InjectModel(Cities.name) private readonly cityModel: Model<Cities>,
           
    ) { }
    
    async cityList(query: CityGetListDto) {
        let { countryId, stateId } = query;
        const { search } = query;
    
        const pipeline = [];
        const $match = { isDeleted: false };
    
        if (search) {
            $match['$or'] = [
                {
                    state: { $regex: `.*${search}.*`, $options: 'i' },
                },
            ];
        }
    
        if (countryId) {
            $match['countryId'] = countryId;
        }
    
        if (stateId) {
            $match['stateId'] = stateId;
        }
    
        pipeline.push({ $match });
        pipeline.push({ $sort: { createdOn: -1 } });
    
        pipeline.push(
            {
                $lookup: {
                    from: 'countries',
                    localField: 'countryId',
                    foreignField: 'countryId',
                    as: 'countryDetails',
                },
            },
            {
                $unwind: {
                    path: '$countryDetails',
                    preserveNullAndEmptyArrays: true, 
                },
            },
            {
                $lookup: {
                    from: 'states',
                    localField: 'stateId',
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
                $project: {
                    _id: 1,
                    stateId: 1,
                    countryId: 1,
                    cityName: 1,
                    cityId: 1,
                    countryDetails: {
                        _id: 1,
                        countryId: 1,
                        countryName: 1,
                    },
                    stateDetails: {
                        _id: 1,
                        stateId: 1,
                        stateName: 1,
                    },
                },
            }
        );
    
        return await this.cityModel.aggregate(pipeline);
    }
}
