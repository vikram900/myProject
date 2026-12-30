import { Injectable, BadRequestException, UnauthorizedException, OnModuleInit } from '@nestjs/common';
import { Model, PipelineStage } from 'mongoose';
import { InjectModel } from '@nestjs/mongoose';
import { AppKey, AppKeySchema } from 'src/app/schema';
import { AddAppKeyDto, ApiKeyPaginationDto, updateAppKeyStatusDto } from './dto';
import { ConfigService } from '@nestjs/config';
import { MasterkeyProvider } from 'src/app/provider/masterkey/masterkey.service';
import { MESSAGES } from '@app/common';

import { v4 as uuid } from 'uuid';

@Injectable()
export class AppKeyService {
  storedMasterKey: string
  constructor(@InjectModel(AppKey.name) private readonly appKeyModel: Model<AppKey>,
    private readonly masterkeyProvider: MasterkeyProvider,

  ) { }


  async addAppKey() {


    const payload = {
      appKeyId: uuid(),
      appKey: uuid(),
      createdOn: new Date(),
      modifiedOn: new Date()
    };

    const data = await this.appKeyModel.create(payload);
    return data;
  }

  async getList(model: ApiKeyPaginationDto) {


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
          {
            $project: {
              appKey: 1,
              appKeyId: 1
            }
          }
        ]
      }
    });

    pipeline.push({
      $unwind: { path: '$total', preserveNullAndEmptyArrays: true }
    });

    const [result] = await this.appKeyModel.aggregate(pipeline);
    return {
      data: result?.data || [],
      count: result?.total?.count || 0,
    };
  }

  async deleteAppKey(id: string): Promise<{ acknowledged: boolean; deletedCount: number }> {
    const data = await this.appKeyModel.deleteOne({
      appKeyId: id
    });

    if (!data.deletedCount) {
      throw new BadRequestException('Data not found');
    }

    return data;
  }

  async getAppKey (appkey:string){

    const data = await this.appKeyModel.findOne({appKey:appkey,isActive:true});
    return data;

  }

  async updateStatus(id:string,model:updateAppKeyStatusDto){
          try {
              const appKey  = await this.appKeyModel.findOne({
                  appKeyId:id
              })
              if(!appKey){
                   throw new BadRequestException(MESSAGES.NOT_FOUND)
              }
              await this.setAppKey(model, appKey);
              return MESSAGES.UPDATED;
  
          } catch (error) {
             throw (error) 
          }
      }
     
      async setAppKey(
        model: updateAppKeyStatusDto,
        appKey: any,
      ) {
        const { isActive } = model;
        if (isActive !== undefined) {
          appKey.isActive = isActive;
        }
        await appKey.save();
        return appKey;
      }
}
