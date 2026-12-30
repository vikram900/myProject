import { BadRequestException, Injectable } from '@nestjs/common';
import { AddAmbulanceFeatureDto } from './dto';
import { Model, Types } from 'mongoose';
import { InjectModel } from '@nestjs/mongoose';
import { ambulanceFeature } from 'src/app/schema';
import { v4 as uuid } from 'uuid';


@Injectable()
export class AddambulanceFeatureService {
    constructor(
        @InjectModel(ambulanceFeature.name) private readonly ambulanceFeatureModel: Model<ambulanceFeature>
    ) { }


    async addFeatureToAmbulance(model: AddAmbulanceFeatureDto) {

        try {
            const { ambulanceId } = model;
            const inputFeatureIds = model.featureIds || [];

            if (!inputFeatureIds.length) {
                throw new BadRequestException('featureIds array is required');
            }

            const uniqueFeatureIds = [...new Set(inputFeatureIds)];
            for (const id of uniqueFeatureIds) {
                if (!Types.ObjectId.isValid(id)) {
                    throw new BadRequestException(`Invalid feature id: ${id}`);
                }
            }

            const existingMappings = await this.ambulanceFeatureModel.find({
                ambulanceId,
                featureId: { $in: uniqueFeatureIds.map((id) => new Types.ObjectId(id)) },
                isDeleted: false,
            });
            const existingIdSet = new Set(existingMappings.map((m) => m.featureId.toString()));

            const payloads = uniqueFeatureIds
                .filter((id) => !existingIdSet.has(id))
                .map((id) => ({
                    ambulanceFeatureId: uuid(),
                    ambulanceId,
                    featureId: new Types.ObjectId(id),
                    isDeleted: false,
                    status: 'active',
                    createdOn: new Date(),
                    modifiedOn: new Date(),
                }));

            const created = payloads.length
                ? await this.ambulanceFeatureModel.insertMany(payloads)
                : [];

            return {
                ambulanceId,
                requestedCount: uniqueFeatureIds.length,
                createdCount: created.length,
                skippedCount: existingMappings.length,
                created,
                skippedFeatureIds: Array.from(existingIdSet),
            };
        } catch (error) {
            throw (error)
        }




    }
    async getOne(id:string){
                
        const data = await this.ambulanceFeatureModel.findOne({ambulanceFeatureId:id});
        if(!data){
          throw new BadRequestException("data not found")
        }
        return data
  
      }

    async getByAmbulanceId(ambulanceId: string) {
        const data = await this.ambulanceFeatureModel.aggregate([
            {
                $match: {
                    ambulanceId,
                    isDeleted: false,
                },
            },
            {
                $lookup: {
                    from: 'ambulancefeaturelists',
                    localField: 'featureId',
                    foreignField: 'featureId',
                    as: 'feature',
                },
            },
            {
                $unwind: {
                    path: '$feature',
                    preserveNullAndEmptyArrays: true,
                },
            },
            {
                $project: {
                    _id: 0,
                    ambulanceFeatureId: 1,
                    ambulanceId: 1,
                    featureId: 1,
                    status: 1,
                    createdOn: 1,
                    modifiedOn: 1,
                    featureTitle: '$feature.title',
                    featureType: '$feature.type',
                    featureMandatory: '$feature.isMandatory',
                },
            },
        ]);

        return {
            ambulanceId,
            count: data.length,
            data,
        };
    }

    async removeFeatureMapping(id: string) {
        const data = await this.ambulanceFeatureModel.findOneAndUpdate(
            { ambulanceFeatureId: id, isDeleted: false },
            { $set: { isDeleted: true, modifiedOn: new Date() } },
            { new: true },
        );
        if (!data) {
            throw new BadRequestException('data not found');
        }
        return { message: 'Feature mapping deleted successfully', data };
    }

    async updateFeaturesForAmbulance(ambulanceId: string, model: AddAmbulanceFeatureDto) {
        const inputFeatureIds = model.featureIds || [];

        if (!inputFeatureIds.length) {
            throw new BadRequestException('featureIds array is required');
        }

        const uniqueFeatureIds = [...new Set(inputFeatureIds)];
        for (const id of uniqueFeatureIds) {
            if (!Types.ObjectId.isValid(id)) {
                throw new BadRequestException(`Invalid feature id: ${id}`);
            }
        }

        const now = new Date();
        const targetObjectIds = uniqueFeatureIds.map((id) => new Types.ObjectId(id));

        const existingMappings = await this.ambulanceFeatureModel.find({
            ambulanceId,
            featureId: { $in: targetObjectIds },
        });
        const activeMappings = await this.ambulanceFeatureModel.find({
            ambulanceId,
            isDeleted: false,
        });

        const existingByFeatureId = new Map(existingMappings.map((m) => [m.featureId.toString(), m]));
        const activeFeatureIdSet = new Set(activeMappings.map((m) => m.featureId.toString()));
        const targetFeatureIdSet = new Set(uniqueFeatureIds);

        const toCreate = uniqueFeatureIds.filter((id) => !existingByFeatureId.has(id));
        const toReactivate = uniqueFeatureIds.filter((id) => {
            const mapping = existingByFeatureId.get(id);
            return mapping && mapping.isDeleted;
        });
        const toSoftDelete = activeMappings
            .filter((m) => !targetFeatureIdSet.has(m.featureId.toString()))
            .map((m) => m.featureId.toString());

        if (toSoftDelete.length) {
            await this.ambulanceFeatureModel.updateMany(
                { ambulanceId, featureId: { $in: toSoftDelete.map((id) => new Types.ObjectId(id)) }, isDeleted: false },
                { $set: { isDeleted: true, modifiedOn: now } },
            );
        }

        if (toReactivate.length) {
            await this.ambulanceFeatureModel.updateMany(
                { ambulanceId, featureId: { $in: toReactivate.map((id) => new Types.ObjectId(id)) }, isDeleted: true },
                { $set: { isDeleted: false, status: 'active', modifiedOn: now } },
            );
        }

        const created = toCreate.length
            ? await this.ambulanceFeatureModel.insertMany(
                toCreate.map((id) => ({
                    ambulanceFeatureId: uuid(),
                    ambulanceId,
                    featureId: new Types.ObjectId(id),
                    isDeleted: false,
                    status: 'active',
                    createdOn: now,
                    modifiedOn: now,
                })),
            )
            : [];

        return {
            ambulanceId,
            requestedCount: uniqueFeatureIds.length,
            existingActiveCount: Array.from(activeFeatureIdSet).length,
            createdCount: created.length,
            reactivatedCount: toReactivate.length,
            removedCount: toSoftDelete.length,
            created,
            reactivatedFeatureIds: toReactivate,
            removedFeatureIds: toSoftDelete,
        };
    }
}

