import { Prop, SchemaFactory, Schema } from "@nestjs/mongoose";
import { HydratedDocument } from "mongoose";

export enum DocumentFor {
    AMBULANCE = "ambulance",
    DRIVER = "driver",
    OPERATOR = "operator",
}

@Schema()
export class RequiredDocument {
    @Prop()
    requiredDocumentId: string;

    @Prop({ required: true })
    documentName: string;

    @Prop({ default: false })
    isMandatory: boolean;

    /** When true, uploads must include front (documentImage) and back (documentImageBack). */
    @Prop({ default: false })
    requiresBothSides: boolean;

    @Prop({ type: String, enum: DocumentFor, required: true })
    documentFor: DocumentFor;

    @Prop({ default: false })
    isDeleted: boolean;

    @Prop({ type: Date })
    createdOn: Date;

    @Prop({ type: Date })
    modifiedOn: Date;
}

export const RequiredDocumentSchema = SchemaFactory.createForClass(RequiredDocument);
export type RequiredDocumentSchemaType = HydratedDocument<RequiredDocument>;

RequiredDocumentSchema.index({ requiredDocumentId: 1 });
RequiredDocumentSchema.index({ documentFor: 1, documentName: 1, isDeleted: 1 });
