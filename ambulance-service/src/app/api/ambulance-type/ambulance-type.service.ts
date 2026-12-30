import { Injectable,BadRequestException } from '@nestjs/common';
import { Model,PipelineStage } from 'mongoose';
import { InjectModel } from '@nestjs/mongoose';
import { ambulanceType,ambulanceTypeSchema } from 'src/app/schema';
import { AddAmbulanceTypeDto,VehicleTypePaginationDto,UpdateVehicleDto } from './dto';
import { v4 as uuid} from 'uuid';
import { MESSAGES } from '@app/common';

@Injectable()
export class AmbulanceTypeService {
    constructor(
        @InjectModel(ambulanceType.name) private readonly ambulanceTypeModel : Model<ambulanceType>
    ){}
    async addAmbulanceType(model:AddAmbulanceTypeDto){
        const {title,} = model
    
        const payload = {
            ambulanceTypeId:uuid(),
            title,
            isDeleted:false,
            createdOn: new Date(),
            modifiedOn: new Date()
        }
    
        const data = await this.ambulanceTypeModel.create(payload)
        return data
    
    }
    async getOne(id:string){
    const data = await this.ambulanceTypeModel.findOne({billingunitId:id});
    return data
    }
     
    async getList(model: VehicleTypePaginationDto) {
      const pipeline: PipelineStage[] = [];
  
      pipeline.push({
          $project: {
              title: 1,
              ambulanceTypeId: 1
          }
      });
  
      const result = await this.ambulanceTypeModel.aggregate(pipeline);
      return {
          data: result || [],
          count: result.length || 0
      };
  }
    
     async updateAmbulanceType(id:string,model:UpdateVehicleDto){
            try {
                const vehicleType  = await this.ambulanceTypeModel.findOne({
                    ambulanceTypeId:id,
                    isDeleted:false
                })
                if(!vehicleType){
                     throw new BadRequestException(MESSAGES.NOT_FOUND)
                }
                await this.setVehicleType(model, vehicleType);
                return MESSAGES.UPDATED;
    
            } catch (error) {
               throw (error) 
            }
        }
       
          async setVehicleType(
            model: UpdateVehicleDto,
            vehicleType: any,
            
          ) {
            
            const { title } = model;
            if ((title)) {
                vehicleType.title = title;
            }
         
           
        
            vehicleType.modifiedOn = new Date();
        
            await vehicleType.save();
            return vehicleType;
          }

}
