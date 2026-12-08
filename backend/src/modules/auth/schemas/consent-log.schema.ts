import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type ConsentLogDocument = ConsentLog & Document;
export type ConsentType = 'terms_of_service' | 'privacy_policy' | 'marketing' | 'parental_consent';

@Schema({ collection: 'consent_logs', timestamps: true })
export class ConsentLog {
  @Prop({ type: Types.ObjectId, ref: 'User', required: true, index: true })
  userId: Types.ObjectId;

  @Prop({
    required: true,
    enum: ['terms_of_service', 'privacy_policy', 'marketing', 'parental_consent'],
    index: true,
  })
  consentType: ConsentType;

  @Prop({ required: true, default: false })
  granted: boolean;

  @Prop({ required: true, default: '2026-12-08' })
  policyVersion: string;

  @Prop({ type: Date, required: true })
  grantedAt: Date;

  @Prop({ type: Date, default: null })
  withdrawnAt?: Date | null;

  @Prop({ type: String, default: null })
  ipAddress?: string | null;

  @Prop({ type: String, default: null })
  userAgent?: string | null;

  @Prop({ type: String, default: null })
  guardianName?: string | null;

  @Prop({ type: String, default: null })
  guardianMobile?: string | null;

  createdAt?: Date;
  updatedAt?: Date;
}

export const ConsentLogSchema = SchemaFactory.createForClass(ConsentLog);
ConsentLogSchema.index({ userId: 1, consentType: 1 }, { unique: true });
