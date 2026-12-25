import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type PlatformSettingsDocument = PlatformSettings & Document;

@Schema({ collection: 'platform_settings', timestamps: true })
export class PlatformSettings {
  @Prop({ type: String, required: true, unique: true, default: 'default', index: true })
  key!: string;

  @Prop({ type: String, required: true, default: 'Swasth Bharat Yojna' })
  platformDisplayName!: string;

  @Prop({
    type: String,
    required: true,
    default: 'Independent Public Health Assistance Platform',
  })
  platformTagline!: string;

  @Prop({ type: String, required: true, enum: ['en', 'hi'], default: 'en' })
  defaultLanguage!: 'en' | 'hi';

  @Prop({ type: [String], default: ['en', 'hi'] })
  supportedLanguages!: string[];

  @Prop({ type: Number, required: true, default: 15 })
  sessionTimeoutMinutesInfo!: number;

  @Prop({ type: String, required: true, default: 'support.sbyhealthservices@gmail.com' })
  supportContactEmail!: string;

  @Prop({ type: String, required: true, default: '+91 1800 123 4567' })
  supportContactPhone!: string;

  @Prop({ type: Number, required: true, default: 500 })
  dailyPaymentUserLimit!: number;

  @Prop({ type: Boolean, required: true, default: true })
  paymentsEnabled!: boolean;

  @Prop({ type: Types.ObjectId, ref: 'User', default: null })
  updatedBySuperAdminId?: Types.ObjectId | null;

  createdAt?: Date;
  updatedAt?: Date;
}

export const PlatformSettingsSchema = SchemaFactory.createForClass(PlatformSettings);
