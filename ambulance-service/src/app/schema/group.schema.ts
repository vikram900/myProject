import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';
@Schema()
export class ChatGroup {
    @Prop({ required: true })
    groupId: string;
    @Prop({ required: true })
    @Prop({ type: [String], required: false })
    members: string[];
    @Prop({ required: false, })
    isDeleted: false;
    @Prop({ required: false, })
    createdOn: Date;
    @Prop({ required: false, })
    modifiedOn: Date;
}

export const ChatGroupSchema = SchemaFactory.createForClass(ChatGroup);

export type ChatGroupSchemaType = HydratedDocument<ChatGroup>;