import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type HospitalDocument = Hospital & Document;

export type HospitalVerificationStatus =
  | 'unverified'
  | 'pending'
  | 'verified'
  | 'rejected';

export type HospitalRecordKind = 'real_verified' | 'demo_fixture';

@Schema({ collection: 'hospitals', timestamps: true })
export class Hospital {
  @Prop({ required: true, unique: true, index: true })
  slug: string;

  @Prop({ required: true, trim: true })
  name: string;

  @Prop({ required: true, lowercase: true, trim: true, index: true })
  nameLower: string;

  @Prop({ required: true })
  address: string;

  @Prop({ required: true, index: true })
  state: string;

  @Prop({ required: true, index: true })
  district: string;

  @Prop({ required: true, length: 6, index: true })
  pinCode: string;

  @Prop({ default: null })
  phone?: string;

  @Prop({ type: Number, default: null })
  latitude?: number;

  @Prop({ type: Number, default: null })
  longitude?: number;

  @Prop({
    required: true,
    enum: ['unverified', 'pending', 'verified', 'rejected'],
    default: 'pending',
    index: true,
  })
  verificationStatus: HospitalVerificationStatus;

  @Prop({
    required: true,
    enum: ['real_verified', 'demo_fixture'],
    default: 'demo_fixture',
    index: true,
  })
  recordKind: HospitalRecordKind;

  @Prop({ default: null })
  verificationEvidenceRef?: string;

  @Prop({ default: '' })
  verificationSummaryEn: string;

  @Prop({ default: '' })
  verificationSummaryHi: string;

  @Prop({ default: false })
  insurerNetworkClaimed: boolean;

  @Prop({ default: false })
  cashlessClaimed: boolean;

  @Prop({ type: Date, default: null })
  lastVerifiedAt?: Date | null;
}

export const HospitalSchema = SchemaFactory.createForClass(Hospital);

// Compound index for bounded queries on MongoDB Atlas M0
HospitalSchema.index({
  verificationStatus: 1,
  recordKind: 1,
  state: 1,
  district: 1,
  pinCode: 1,
});

HospitalSchema.index({
  verificationStatus: 1,
  recordKind: 1,
  nameLower: 1,
});
