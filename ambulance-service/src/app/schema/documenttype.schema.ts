import { Prop, SchemaFactory, Schema } from "@nestjs/mongoose";
import { HydratedDocument } from "mongoose";

@Schema()
export class DocumentType {
    @Prop()
    documentTypeId: string;

    @Prop()
    driverId: string;

    @Prop()
    title: string;

    @Prop({ required: false })
    image: string;

    @Prop()
    usedAs: string;

    @Prop({ default: false }) 
    isDeleted: boolean;

    @Prop({ type: Date }) 
    createdOn: Date;

    @Prop({ type: Date })
    modifiedOn: Date;
}

export const DocumentTypeSchema = SchemaFactory.createForClass(DocumentType);
export type DocumentTypeSchemaType = HydratedDocument<DocumentType>;

DocumentTypeSchema.index({ documentTypeId: 1 });
DocumentTypeSchema.index({ title: 1 });
