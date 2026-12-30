import { Prop ,Schema,SchemaFactory} from "@nestjs/mongoose";
import { HydratedDocument } from "mongoose";

export enum ShiftType {
  DAY_SHIFT = 'day',
  NIGHT_SHIFT = 'night'
}

@Schema({ _id: false })
export class PricingEntry {
    @Prop({ required: true })
    startTime: string;
    
    @Prop({ required: true })
    endTime: string;
    
    @Prop({ type: Number, required: true })
    price: number;
}

@Schema()
export class AmbulancePrice{
    @Prop()
    ambulancePriceId:string;
    @Prop()
    ambulanceId:string;
    @Prop({ type: String, enum: ShiftType, required: true })
    shift: ShiftType;
    @Prop({ type: Number, required: true })
    minBilled: number;
    @Prop()
    priceUnit:string;
    @Prop({ type: Number, default: 0 })
    tax: number;
    @Prop({ type: [PricingEntry], required: true })
    pricing: PricingEntry[];
    @Prop({ required: false, })
    createdOn: Date;
    @Prop({ required: false, })
    modifiedOn: Date;
    @Prop({ default: false })
    isDeleted: boolean;
}

export const ambulancePriceSchema = SchemaFactory.createForClass(AmbulancePrice);

ambulancePriceSchema.index({ ambulanceId: 1 });

export type ambulancePriceSchemaType = HydratedDocument<AmbulancePrice>
