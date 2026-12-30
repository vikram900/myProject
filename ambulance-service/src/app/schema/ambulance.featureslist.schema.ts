import { Prop,Schema,SchemaFactory } from "@nestjs/mongoose";;
import { HydratedDocument, Types } from "mongoose";

@Schema()
export class ambulanceFeatureList{
    @Prop({ type: Types.ObjectId, default: () => new Types.ObjectId() })
    featureId:Types.ObjectId;
    @Prop()
    title:string;
    @Prop()
    type:string;
    @Prop({ default: false })
    isMandatory:boolean;
    @Prop({ default: false })
    isDeleted: false;
    @Prop({ required: false, unique: false })
    createdOn: Date;
    @Prop({ required: false, unique: false })
    modifiedOn: Date;

}

export const ambulanceFeatureListSchema =   SchemaFactory.createForClass(ambulanceFeatureList) ;
export type ambulanceFeatureListSchemaType = HydratedDocument<ambulanceFeatureList>

ambulanceFeatureListSchema.index({title:1})
ambulanceFeatureListSchema.index({featureId:1})