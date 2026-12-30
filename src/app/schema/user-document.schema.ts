import { Prop, SchemaFactory, Schema } from "@nestjs/mongoose";
import { HydratedDocument } from "mongoose";

export enum userDocumentStatus {
    PENDING = "pending",
    ACCEPTED = "accepted",
    REJECTED = 'rejected'
}
@Schema()
export class UserDocuments {

    @Prop()
    userDocumentId: string;

    @Prop()
    documentTypeId: string;

    @Prop()
    driverId: string;

    @Prop()
    frontSide: string;

    @Prop()
    backSide: string;

    @Prop({
            type: String,
            enum: userDocumentStatus,
            default: userDocumentStatus.PENDING
        })
        status:userDocumentStatus;

    @Prop({ default: false }) 
    isDeleted: boolean;

    @Prop({ type: Date }) 
    createdOn: Date;

    @Prop({ type: Date })
    modifiedOn: Date;
}

export const UserDocumentSchema = SchemaFactory.createForClass(UserDocuments);
export type UserDocumentSchemaType = HydratedDocument<UserDocuments>;

UserDocumentSchema.index({ userDocumentId: 1 });
UserDocumentSchema.index({ documentTypeId: 1 });
UserDocumentSchema.index({ status: 1 });
UserDocumentSchema.index({ driverId: 1 });
