import { Injectable,BadRequestException } from '@nestjs/common';
import { Model,PipelineStage } from 'mongoose';
import { InjectModel } from '@nestjs/mongoose';
import { priceType } from 'src/app/schema';
import { AddPriceTypeDto,UpdatePriceTypeDto,PriceTypePaginationDto } from './dto';
import { v4 as uuid } from 'uuid';
import { MESSAGES } from '@app/common';


@Injectable()
export class PriceTypeService {
    constructor(
        @InjectModel(priceType.name) private readonly priceTypeModel: Model<priceType>
    ){
    }

    async addPriceType(model:AddPriceTypeDto){
        const {title} = model
    
        const payload = {
            priceTypeId:uuid(),
            title,
            createdOn: new Date(),
            modifiedOn: new Date()
        }
    
        const data = await this.priceTypeModel.create(payload)
        return data
    
    }
    
    async getOne(id:string){
    const data = await this.priceTypeModel.findOne({priceTypeId:id});
    return data
    }
    
    
       async getList(model:PriceTypePaginationDto ) {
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
                    priceTypeId:1
                  } }, 
                ],
              },
            });
        
            pipeline.push({ $unwind: { path: '$total', preserveNullAndEmptyArrays: true } });
        
            const [result] = await this.priceTypeModel.aggregate(pipeline);
            return {
              data: result?.data || [],
              count: result?.total?.count || 0,
            };
        }
    
     async updatePriceType(id:string,model:UpdatePriceTypeDto){
            try {
                const priceType  = await this.priceTypeModel.findOne({
                    priceTypeId:id,
                    isDeleted:false
                })
                if(!priceType){
                     throw new BadRequestException(MESSAGES.NOT_FOUND)
                }
                await this.setPriceType(model, priceType);
                return MESSAGES.UPDATED;
    
            } catch (error) {
               throw (error) 
            }
        }
       
          async setPriceType(
            model: UpdatePriceTypeDto,
            priceType: any,
            
          ) {
            
            const { title } = model;
            if ((title)) {
                priceType.title = title;
            }
         
           
        
            priceType.modifiedOn = new Date();
        
            await priceType.save();
            return priceType;
          }
    
          async removedata(id: string): Promise<{ acknowledged: boolean; deletedCount: number }> {
            try {
                const data = await this.priceTypeModel.deleteOne({ priceTypeId: id });
        
                if (!data.deletedCount) {
                    throw new BadRequestException('Data not found');
                }
        
                return data;
            } catch (error) {
                throw error;
            }
        }
}
