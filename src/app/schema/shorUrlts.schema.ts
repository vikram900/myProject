import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

@Schema({ timestamps: true })
export class ShortUrl {
  @Prop({ required: true, unique: true })
  shortUrlId: string;

  @Prop({ required: true })
  originalUrl: string;


  @Prop({ required: false })
  expiresAt?: Date;

  @Prop({ default: false })
  isDeleted: boolean;
}

export const ShortUrlSchema = SchemaFactory.createForClass(ShortUrl);

// Optional: TTL index if using `expiresAt`
ShortUrlSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export type ShortUrlDocument = HydratedDocument<ShortUrl>;
