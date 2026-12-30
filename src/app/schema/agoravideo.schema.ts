import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';
@Schema()
export class AgoraVideoToken {
    @Prop({ required: true })
    token: string;
    @Prop({ required: true })
    userId: string;
    @Prop({ required: true })
    role: string
    @Prop({ required: true })
    channelName: string
    @Prop({ required: false, unique: false })
    isDeleted: false;
    @Prop({ required: false, unique: false })
    createdOn: Date;
    @Prop({ required: false, unique: false })
    modified: Date;
}

export const AgoraVideoSchema = SchemaFactory.createForClass(AgoraVideoToken);

export type AgoraVideoSchemaType = HydratedDocument<AgoraVideoToken>;

AgoraVideoSchema.index({ userId: 1 });