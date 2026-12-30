import { Schema,SchemaFactory,Prop } from "@nestjs/mongoose";
import { HydratedDocument } from "mongoose";

@Schema()
export class ambulanceType{

@Prop()
ambulanceTypeId:string;
@Prop()
title:string;
@Prop()
isDeleted: false;
@Prop({ required: false, unique: false })
createdOn: Date;
@Prop({ required: false, unique: false })
modifiedOn: Date;

}

export const ambulanceTypeSchema = SchemaFactory.createForClass(ambulanceType)
export type ambulanceTypeSchemaType =  HydratedDocument<ambulanceType>