import { Injectable, BadRequestException, ConflictException } from '@nestjs/common';
import { Model, PipelineStage } from 'mongoose';
import { InjectModel } from '@nestjs/mongoose';
import { AmbulancePrice, ambulancePriceSchema, ShiftType } from 'src/app/schema';
import { AddAmbulancePriceDto, PaginationDto } from './dto';
import { v4 as uuid } from 'uuid';

@Injectable()
export class AmbulancePriceService {
    constructor(
        @InjectModel(AmbulancePrice.name) private readonly ambulancePriceModel: Model<AmbulancePrice>
    ) { }

    async ambulancePrice(model: AddAmbulancePriceDto) {
        try {
            const { ambulanceId, shift, minBilled, priceUnit, tax = 0, pricing } = model;

            // Check if a price already exists for this ambulance and shift
            const existingPrice = await this.ambulancePriceModel.findOne({
                ambulanceId,
                shift,
                isDeleted: false
            });

            if (existingPrice) {
                throw new ConflictException(`Price already exists for ambulance ${ambulanceId} with shift ${shift}`);
            }


            const payload = {
                ambulancePriceId: uuid(),
                ambulanceId,
                shift, //day or night
                minBilled,
                priceUnit,
                tax,
                pricing,
                createdOn: new Date(),
                modifiedOn: new Date(),
                isDeleted: false
            };

            const data = await this.ambulancePriceModel.create(payload);
            return data;
        } catch (error) {
            throw error;
        }
    }

   
}
