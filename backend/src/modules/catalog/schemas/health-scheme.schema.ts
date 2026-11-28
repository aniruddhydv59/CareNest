import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type HealthSchemeDocument = HealthScheme & Document;

export type SchemeApprovalStatus =
  | 'draft'
  | 'pending_verification'
  | 'owner_approved'
  | 'archived';

export type HealthSchemeCategory =
  | 'preventive_care'
  | 'maternal_child'
  | 'senior_support'
  | 'chronic_care'
  | 'rural_access';

@Schema({ collection: 'health_schemes', timestamps: true })
export class HealthScheme {
  @Prop({ required: true, unique: true, index: true })
  slug: string;

  @Prop({ required: true, unique: true })
  code: string;

  @Prop({ required: true })
  name: string;

  @Prop({ required: true, index: true })
  category: HealthSchemeCategory;

  @Prop({ required: true })
  categoryLabel: string;

  @Prop({ required: true, index: true, default: 'draft' })
  approvalStatus: SchemeApprovalStatus;

  @Prop({ type: Date, default: null })
  ownerApprovedAt: Date | null;

  @Prop({ required: true })
  coverageScope: string;

  @Prop({ required: true })
  targetBeneficiaries: string;

  @Prop({ required: true })
  regionScope: string;

  @Prop({ required: true })
  indicativeBenefitCapInr: number;

  @Prop({ required: true })
  assistanceType: string;

  @Prop({ required: true })
  summary: string;

  @Prop({ type: [String], default: [] })
  eligibilityCriteria: string[];

  @Prop({ type: [String], default: [] })
  requiredDocuments: string[];

  @Prop({ type: [String], default: [] })
  importantDisclosures: string[];

  @Prop({ default: true })
  isDemoData: boolean;
}

export const HealthSchemeSchema = SchemaFactory.createForClass(HealthScheme);
HealthSchemeSchema.index({ approvalStatus: 1, category: 1 });
