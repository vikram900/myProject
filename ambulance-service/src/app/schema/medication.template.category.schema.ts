import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

@Schema()
export class TemplateCategory {
    @Prop({ required: false })
    id: string;
    @Prop({ required: false })
    name: string;
    @Prop({ required: false })
    slug: string;
    @Prop({ required: false })
    description: string;
    @Prop({ required: false, default: false })
    isDeleted: boolean;
    @Prop({ required: false })
    createdOn: Date;
    @Prop({ required: false })
    modifiedOn: Date;
}

export const TemplateCategorySchema = SchemaFactory.createForClass(TemplateCategory);
export type TemplateCategorySchemaType = HydratedDocument<TemplateCategory>;