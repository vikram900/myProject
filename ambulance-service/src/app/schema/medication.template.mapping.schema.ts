
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

@Schema()
export class MedicationTemplateMapping {

    @Prop({ required: false })
    id:string;
    @Prop({ required: false })
    parentTemplateId: string;
    @Prop({ required: false })
    templateId: string;
    @Prop({ required: false })
    doctorId: string;
    @Prop({ required: false })
    isDeleted: false;
    @Prop({ required: false,  })
    createdOn: Date;
    @Prop({ required: false})
    modifiedOn: Date;
}

export const MedicationTemplateMappingSchema = SchemaFactory.createForClass(MedicationTemplateMapping);
export type MedicationTemplateMappingSchemaType = HydratedDocument<MedicationTemplateMapping>;