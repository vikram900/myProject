import { Prop,SchemaFactory,Schema } from "@nestjs/mongoose";
import {  HydratedDocument } from "mongoose";

@Schema()
export class priceType{
    @Prop()
    priceTypeId:string;
    @Prop()
    title:string;
    @Prop()
    isDeleted: false;
    @Prop({ required: false, unique: false })
    createdOn: Date;
    @Prop({ required: false, unique: false })
    modifiedOn: Date;

}
export const priceTypeSchema = SchemaFactory.createForClass(priceType);

export type  priceTypeSchemaType = HydratedDocument<priceType>

priceTypeSchema.index({priceTypeId:1})
priceTypeSchema.index({title:1})