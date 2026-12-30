import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model,PipelineStage, Types } from 'mongoose';
import { addAmbulanceFeatureBulkDto, addAmbulanceFeatureListDto, paginatedFeatureDto, updateAmbulanceFeatureListDto } from './dto';
import { ambulanceFeatureList, ambulanceType } from 'src/app/schema';
import {MESSAGES} from '@app/common'

@Injectable()
export class AmbulanceFeatureService {
  constructor(
    @InjectModel(ambulanceFeatureList.name) private readonly ambulanceFeatureModel:Model<ambulanceFeatureList>,
    @InjectModel(ambulanceType.name) private readonly ambulanceTypeModel: Model<ambulanceType>,
  ){}

  private escapeRegExp(value: string): string {
    return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }

  private async resolveAmbulanceTypeId(typeOrTitle: string): Promise<string> {
    const normalized = typeOrTitle?.trim();
    if (!normalized) {
      throw new BadRequestException('Ambulance type is required');
    }

    const byId = await this.ambulanceTypeModel.findOne({
      ambulanceTypeId: normalized,
      isDeleted: false,
    });
    if (byId) {
      return byId.ambulanceTypeId;
    }

    const byTitle = await this.ambulanceTypeModel.findOne({
      title: { $regex: `^${this.escapeRegExp(normalized)}$`, $options: 'i' },
      isDeleted: false,
    });
    if (byTitle) {
      return byTitle.ambulanceTypeId;
    }

    throw new BadRequestException('Ambulance type not found');
  }

  async addAmbulanceFeature(model:addAmbulanceFeatureListDto){

    const {title,type,isMandatory} = model
    const ambulanceTypeId = await this.resolveAmbulanceTypeId(type);
    const payload = {
        featureId:new Types.ObjectId(),
        title,
        type: ambulanceTypeId,
        isMandatory: isMandatory ?? false,
        isDeleted: false,
        createdOn:new Date(),
        modifiedOn:new Date()
    }
    const data = await this.ambulanceFeatureModel.create(payload);
    return data

  }

  async addAmbulanceFeatureBulk(model: addAmbulanceFeatureBulkDto) {
    const { features } = model;
    if (!features?.length) {
      throw new BadRequestException('Features array is required');
    }

    const now = new Date();
    const payload = await Promise.all(
      features.map(async (item) => ({
        featureId: new Types.ObjectId(),
        title: item.title,
        type: await this.resolveAmbulanceTypeId(item.type),
        isMandatory: item.isMandatory ?? false,
        isDeleted: false,
        createdOn: now,
        modifiedOn: now,
      })),
    );

    const data = await this.ambulanceFeatureModel.insertMany(payload);
    return {
      insertedCount: data.length,
      data,
    };
  }
  async getOne(id:string){
    try {
        if (!Types.ObjectId.isValid(id)) {
          throw new BadRequestException('Invalid feature id');
        }
        const data = await this.ambulanceFeatureModel.findOne({featureId:new Types.ObjectId(id), isDeleted: false});
        if(!data){
            throw new BadRequestException('data not found');
        }
        return data;
    } catch (error) {
        throw (error)
    }



}

 async updateFeature(id:string,model:updateAmbulanceFeatureListDto){
        try {
            if (!Types.ObjectId.isValid(id)) {
              throw new BadRequestException('Invalid feature id');
            }
            const feature = await this.ambulanceFeatureModel.findOne({
                featureId:new Types.ObjectId(id),
                isDeleted:false
            })
            if(!feature){
                 throw new BadRequestException(MESSAGES.NOT_FOUND)
            }
            await this.setFeature(model, feature);
            return MESSAGES.UPDATED;

        } catch (error) {
           throw (error) 
        }
    }
   
      async setFeature(
        model: updateAmbulanceFeatureListDto,
        feature: any,
        
      ) {
        
        const { title,type,isMandatory } = model;
        if ((title)) {
            feature.title = title;
        }
     
        if ((type)) {
            feature.type = await this.resolveAmbulanceTypeId(type);
        }
        if (isMandatory !== undefined) {
            feature.isMandatory = isMandatory;
        }
    
        feature.modifiedOn = new Date();
    
        await feature.save();
        return feature;
      }

      async getList(model: paginatedFeatureDto) {
        let { pageNumber, pageSize, ambulanceTypeId, ambulanceTypeTitle, search } = model;
    
        pageNumber = Math.max(1, parseInt(pageNumber as any, 10) || 1);
        pageSize = Math.max(1, parseInt(pageSize as any, 10) || 10);
    
        const pipeline: PipelineStage[] = [];
        const matchStage: Record<string, any> = { isDeleted: false };

        if (ambulanceTypeTitle) {
          const normalizedTitle = ambulanceTypeTitle.trim();
          const selectedAmbulanceType = await this.ambulanceTypeModel.findOne({
            title: { $regex: this.escapeRegExp(normalizedTitle), $options: 'i' },
            isDeleted: false,
          });

          const typeToMatch = selectedAmbulanceType?.title || normalizedTitle;
          matchStage.$or = [
            {
              type: {
                $regex: this.escapeRegExp(typeToMatch),
                $options: 'i',
              },
            },
            ...(selectedAmbulanceType?.ambulanceTypeId
              ? [{ type: selectedAmbulanceType.ambulanceTypeId }]
              : []),
          ];
        } else if (ambulanceTypeId) {
          const selectedAmbulanceType = await this.ambulanceTypeModel.findOne({
            ambulanceTypeId,
            isDeleted: false,
          });

          if (!selectedAmbulanceType) {
            throw new BadRequestException('Ambulance type not found');
          }

          // Support both patterns:
          // 1) feature.type stores ambulance type title
          // 2) feature.type stores ambulanceTypeId
          matchStage.$or = [
            { type: selectedAmbulanceType.ambulanceTypeId },
            {
              type: {
                $regex: this.escapeRegExp(selectedAmbulanceType.title),
                $options: 'i',
              },
            },
          ];
        }

        if (search?.trim()) {
          matchStage.title = { $regex: this.escapeRegExp(search.trim()), $options: 'i' };
        }

        pipeline.push({ $match: matchStage });
    
        const skip = (pageNumber - 1) * pageSize;
    
        pipeline.push({
          $facet: {
            total: [{ $count: 'count' }],
            data: [
              { $skip: skip },
              { $limit: pageSize },
              { $project: {
                title:1,
                featureId:1,
                type:1,
                isMandatory:1
              } }, 
            ],
          },
        });
    
        pipeline.push({ $unwind: { path: '$total', preserveNullAndEmptyArrays: true } });
    
        const [result] = await this.ambulanceFeatureModel.aggregate(pipeline);
        return {
          data: result?.data || [],
          count: result?.total?.count || 0,
        };
    }
    
      
    async removedata(id: string) {
      try {
          if (!Types.ObjectId.isValid(id)) {
            throw new BadRequestException('Invalid feature id');
          }
          const data = await this.ambulanceFeatureModel.findOneAndUpdate(
            { featureId: new Types.ObjectId(id), isDeleted: false },
            {
              $set: {
                isDeleted: true,
                modifiedOn: new Date(),
              },
            },
            { new: true },
          );
  
          if (!data) {
              throw new BadRequestException('Data not found');
          }
  
          return { message: 'Feature deleted successfully' };
      } catch (error) {
          throw error;
      }
  }
  
  
}
