import { Injectable,BadRequestException } from '@nestjs/common';
import { Model,PipelineStage } from 'mongoose';
import { InjectModel } from '@nestjs/mongoose';
import { TestSuggestion } from 'src/app/schema';
import { TestSuggestionAdd,TestSuggestionUpdate,TestSuggestionGetAll } from './dto';
import { v4 as uuid } from 'uuid';
import { MESSAGES } from '@app/common';

@Injectable()
export class TestSuggestionService {

    constructor(
        @InjectModel(TestSuggestion.name) private readonly TestSuggestionModel: Model<TestSuggestion>
    ){
    }

    async addTestSuggestion(model:TestSuggestionAdd){
        const {test_id,disease_id} = model
    
        const payload = {
            testSuggestionId:uuid(),
            test_id,
            disease_id,
            isDeleted:false,
            createdOn: new Date(),
            modifiedOn: new Date()
        }
    
        const data = await this.TestSuggestionModel.create(payload)
        return data
    
    }
    
    async getOne(id:string){
    const data = await this.TestSuggestionModel.findOne({testSuggestionId:id});
    return data
    }
    
    
       async getList(model:TestSuggestionGetAll ) {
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
                    test_id:1,
                    disease_id:1,
                    testSuggestionId:1
                  } }, 
                ],
              },
            });
        
            pipeline.push({ $unwind: { path: '$total', preserveNullAndEmptyArrays: true } });
        
            const [result] = await this.TestSuggestionModel.aggregate(pipeline);
            return {
              data: result?.data || [],
              count: result?.total?.count || 0,
            };
        }
    
     async updateTestSuggestion(id:string,model:TestSuggestionUpdate){
            try {
                const priceType  = await this.TestSuggestionModel.findOne({
                    testSuggestionId:id,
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
            model: TestSuggestionUpdate,
            priceType: any,
            
          ) {
            
            const { test_id,disease_id } = model;
            if ((test_id)) {
                priceType.title = test_id;
            }
            if ((disease_id)) {
                priceType.disease_id = disease_id;
            }
         
           
        
            priceType.modifiedOn = new Date();
        
            await priceType.save();
            return priceType;
          }
    
          async removedata(id: string): Promise<{ acknowledged: boolean; deletedCount: number }> {
            try {
                const data = await this.TestSuggestionModel.deleteOne({ testSuggestionId: id });
        
                if (!data.deletedCount) {
                    throw new BadRequestException('Data not found');
                }
        
                return data;
            } catch (error) {
                throw error;
            }
        }
}
