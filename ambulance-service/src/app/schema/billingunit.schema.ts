import { Prop,SchemaFactory,Schema } from "@nestjs/mongoose";
import {  HydratedDocument } from "mongoose";

@Schema()
export class billingUnit{
    @Prop()
    billingunitId:string;
    @Prop()
    title:string;
    @Prop()
    isDeleted: false;
    @Prop({ required: false, unique: false })
    createdOn: Date;
    @Prop({ required: false, unique: false })
    modifiedOn: Date;

}
export const billingUnitSchema = SchemaFactory.createForClass(billingUnit);

export type  billingUnitSchemaType = HydratedDocument<billingUnit>

billingUnitSchema.index({billingunitId:1})
billingUnitSchema.index({title:1})