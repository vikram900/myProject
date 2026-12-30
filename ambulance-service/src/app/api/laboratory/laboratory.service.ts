
import { Injectable, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { model, Model } from 'mongoose';
import { Laboratory, TestBooking, LaboratoryDocument,USER } from 'src/app/schema';
import { CreateLaboratoryDto } from './dto';
import { Msg91Service } from 'src/app/services/msg91/msg91.service';
import {v4 as uuid} from 'uuid'

@Injectable()
export class LaboratoryService {
    private readonly logger = new Logger(LaboratoryService.name);

    constructor(
        @InjectModel(Laboratory.name)
        private readonly laboratoryModel: Model<LaboratoryDocument>,
        // @InjectModel(USER.name)
        // private readonly userModel: Model<USER>,
        private readonly msg91Service: Msg91Service,
      ) {}

      async create(createTestLaboratoryDto: CreateLaboratoryDto) {
        try {
          const createLab = new this.laboratoryModel({laboratotyId:uuid(),...createTestLaboratoryDto});
          
         
          
          await createLab.save();
          return {status:"ok"};
        } catch (error) {
          this.logger.error('Failed to create test lab', error);
          throw error;
        }
      }
}
