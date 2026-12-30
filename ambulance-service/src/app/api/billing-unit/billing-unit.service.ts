import { Injectable,BadRequestException } from '@nestjs/common';
import { Model ,PipelineStage} from 'mongoose';
import { InjectModel } from '@nestjs/mongoose';
import { billingUnit,billingUnitSchema } from 'src/app/schema';
import { AddBillingUnitDto ,UnitPaginationDto,UpdtaeBillingUnitDto,} from './dto';
import { MESSAGES } from '@app/common';


import { v4 as uuid } from 'uuid';

@Injectable()
export class BillingUnitService {
    constructor(@InjectModel(billingUnit.name) private readonly billingUnitModel: Model<billingUnit>){ }

async addBillingUnit(model:AddBillingUnitDto){
    const {title} = model

    const payload = {
        billingunitId:uuid(),
        title,
        createdOn: new Date(),
        modifiedOn: new Date()
    }

    const data = await this.billingUnitModel.create(payload)
    return data

}

async getOne(id:string){
const data = await this.billingUnitModel.findOne({billingunitId:id});
return data
}


   async getList(model:UnitPaginationDto ) {
        let { pageNumber, pageSize } = model;
    
        pageNumber = Math.max(1, parseInt(pageNumber as any, 10) || 1);
        pageSize = Math.max(1, parseInt(pageSize as any, 10) || 10);
    
        const pipeline: PipelineStage[] = [];
    
        const skip = (pageNumber - 1) * pageSize;
    
        pipeline.push({
          $facet: {
            total: [{ $count: 'count' }],
            data: [
              { $skip: skip },
              { $limit: pageSize },
              { $project: {
                title:1,
                billingunitId:1
              } }, 
            ],
          },
        });
    
        pipeline.push({ $unwind: { path: '$total', preserveNullAndEmptyArrays: true } });
    
        const [result] = await this.billingUnitModel.aggregate(pipeline);
        return {
          data: result?.data || [],
          count: result?.total?.count || 0,
        };
    }

 async updateBillingUnit(id:string,model:UpdtaeBillingUnitDto){
        try {
            const billingUnit  = await this.billingUnitModel.findOne({
                billingunitId:id,
                isDeleted:false
            })
            if(!billingUnit){
                 throw new BadRequestException(MESSAGES.NOT_FOUND)
            }
            await this.setBilling(model, billingUnit);
            return MESSAGES.UPDATED;

        } catch (error) {
           throw (error) 
        }
    }
   
      async setBilling(
        model: UpdtaeBillingUnitDto,
        billingUnit: any,
        
      ) {
        
        const { title } = model;
        if ((title)) {
            billingUnit.title = title;
        }
     
       
    
        billingUnit.modifiedOn = new Date();
    
        await billingUnit.save();
        return billingUnit;
      }

      async removedata(id: string): Promise<{ acknowledged: boolean; deletedCount: number }> {
        try {
            const data = await this.billingUnitModel.deleteOne({ billingunitId: id });
    
            if (!data.deletedCount) {
                throw new BadRequestException('Data not found');
            }
    
            return data;
        } catch (error) {
            throw error;
        }
    }

}
