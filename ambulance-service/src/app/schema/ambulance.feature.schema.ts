import { Prop,SchemaFactory,Schema } from "@nestjs/mongoose";
import {  HydratedDocument, Types } from "mongoose";

@Schema()
export class ambulanceFeature{
    @Prop()
    ambulanceFeatureId:string;
    @Prop({ type: Types.ObjectId })
    featureId:Types.ObjectId;
    @Prop()
    ambulanceId:string;
    @Prop({ default: false })
    isDeleted: false;
    @Prop({ type: String, enum: ['active', 'inactive'], default: 'active' })
    status: string;
    @Prop({ required: false, unique: false })
    createdOn: Date;
    @Prop({ required: false, unique: false })
    modifiedOn: Date;

}
export const ambulanceFeatureSchema = SchemaFactory.createForClass(ambulanceFeature);

export type  ambulanceFeatureSchemaType = HydratedDocument<ambulanceFeature>

ambulanceFeatureSchema.index({ambulanceFeatureId:1})
ambulanceFeatureSchema.index({featureId:1})
ambulanceFeatureSchema.index({ ambulanceId: 1, featureId: 1, isDeleted: 1 }, { unique: true })