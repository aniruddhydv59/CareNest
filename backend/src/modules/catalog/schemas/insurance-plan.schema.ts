import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type InsurancePlanDocument = InsurancePlan & Document;

export type InsurancePlanCategory =
  | 'family_floater'
  | 'individual'
  | 'senior_care'
  | 'maternity_plus'
  | 'critical_illness';

@Schema({ collection: 'insurance_plans', timestamps: true })
export class InsurancePlan {
  @Prop({ required: true, unique: true, index: true })
  slug: string;

  @Prop({ required: true, unique: true })
  code: string;

  @Prop({ required: true })
  name: string;

  @Prop({ required: true, index: true })
  category: InsurancePlanCategory;

  @Prop({ required: true })
  categoryLabel: string;

  @Prop({ required: true })
  providerLabel: string;

  @Prop({ required: true })
  sumInsuredInr: number;

  @Prop({ required: true })
  indicativeAnnualPremiumInr: number;

  @Prop({ required: true })
  waitingPeriodMonths: number;

  @Prop({ required: true })
  roomRentRule: string;

  @Prop({ required: true })
  preHospitalizationDays: number;

  @Prop({ required: true })
  postHospitalizationDays: number;

  @Prop({ required: true })
  dayCareCovered: boolean;

  @Prop({ required: true })
  annualCheckupIncluded: boolean;

  @Prop({ required: true })
  copayPercent: number;

  @Prop({ required: true })
  summary: string;

  @Prop({ required: true })
  eligibilitySummary: string;

  @Prop({ type: [String], default: [] })
  keyHighlights: string[];

  @Prop({ type: [String], default: [] })
  exclusions: string[];

  @Prop({ type: [String], default: [] })
  underwritingNotes: string[];

  @Prop({ default: true, index: true })
  isActive: boolean;

  @Prop({ default: true })
  isDemoData: boolean;
}

export const InsurancePlanSchema = SchemaFactory.createForClass(InsurancePlan);
InsurancePlanSchema.index({ category: 1, isActive: 1 });
