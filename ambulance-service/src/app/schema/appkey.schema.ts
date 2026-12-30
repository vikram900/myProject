import { Prop,SchemaFactory,Schema } from "@nestjs/mongoose";
import {  HydratedDocument } from "mongoose";

@Schema()
export class AppKey{
    @Prop()
    appKeyId:string;
    @Prop()
    appKey:string;
    @Prop({required:true,default:true})
    isActive:boolean
    @Prop()
    isDeleted: false;
    @Prop({ required: false, unique: false })
    createdOn: Date;
    @Prop({ required: false, unique: false })
    modifiedOn: Date;

}
export const AppKeySchema = SchemaFactory.createForClass(AppKey);

export type  AppKeySchemaType = HydratedDocument<AppKey>

AppKeySchema.index({appKeyId:1})
AppKeySchema.index({appKey:1})