import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

@Schema()
export class ChatMessage {
    @Prop({ required: false })
    messageId:string;
    @Prop({ required: false })
    senderId: string;
    @Prop({ required: false })
    groupId: string;
    @Prop({ required: false })
    content: string;
    @Prop({ required: false })
    contentType: string;
    @Prop({ required: false, unique: false })
    isDeleted: false;
    @Prop({ required: false, unique: false })
    createdOn: Date;
    @Prop({ required: false, unique: false })
    modifiedOn: Date;
}

export const ChatMessageSchema = SchemaFactory.createForClass(ChatMessage);
export type ChatMessageSchemaType = HydratedDocument<ChatMessage>;