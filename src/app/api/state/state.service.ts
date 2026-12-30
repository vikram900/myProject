import { BadGatewayException, BadRequestException, Injectable, NotFoundException, HttpException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { v4 as uuid } from 'uuid';
import { stateListQueryDto } from './dto';
import { State,StateSchema } from 'src/app/schema';

@Injectable()
export class StateService {

 constructor(
        @InjectModel(State.name) private readonly stateModel: Model<State>,
       
) { }

async stateList(query: stateListQueryDto) {
    let { countryId } = query;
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
            $project: {
                _id: 1,
                stateId: 1,
                countryId: 1,
                stateName: 1,
                countryDetails: {
                    _id: 1,
                    countryId: 1,
                    countryName: 1,
                }
            },
        }
    );

    return await this.stateModel.aggregate(pipeline);
}

}
