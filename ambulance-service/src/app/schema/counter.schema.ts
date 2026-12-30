import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

@Schema({ timestamps: true })
export class Counter {
    @Prop({ required: true })
    name: string;

    @Prop({ required: true, default: 0 })
    sequence_value: number;
}

export const CounterSchema = SchemaFactory.createForClass(Counter);

// Add index for better performance
CounterSchema.index({ name: 1 });

export type CounterDocument = HydratedDocument<Counter>;
