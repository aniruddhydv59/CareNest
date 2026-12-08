import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type CitizenProfileDocument = CitizenProfile & Document;

export type GenderType = 'female' | 'male' | 'other' | 'prefer_not_to_say' | '';

@Schema({ collection: 'citizen_profiles', timestamps: true })
export class CitizenProfile {
  @Prop({ type: Types.ObjectId, ref: 'User', required: true, unique: true, index: true })
  userId: Types.ObjectId;

  @Prop({ required: true, trim: true, minlength: 2, maxlength: 120 })
  fullName: string;

  @Prop({ type: String, trim: true, lowercase: true, default: '' })
  email?: string;

  @Prop({ type: String, default: null })
  dateOfBirth?: string | null;

  @Prop({
    type: String,
    enum: ['female', 'male', 'other', 'prefer_not_to_say', ''],
    default: '',
  })
  gender?: GenderType;

  @Prop({ type: String, default: null })
  stateCode?: string | null;

  @Prop({ type: String, default: null })
  stateLabel?: string | null;

  @Prop({ type: String, default: null })
  districtCode?: string | null;

  @Prop({ type: String, default: null })
  districtLabel?: string | null;

  @Prop({ type: String, trim: true, default: '' })
  fullAddress?: string;

  @Prop({ type: [{ type: String }], default: [] })
  preferredHospitalIds: string[];

  @Prop({ type: String, trim: true, default: null })
  nomineeName?: string | null;

  @Prop({ type: String, trim: true, default: null })
  nomineeRelationship?: string | null;

  @Prop({ type: String, trim: true, default: null })
  nomineeContact?: string | null;

  @Prop({ type: Date, default: null })
  nomineeUpdatedAt?: Date | null;

  createdAt?: Date;
  updatedAt?: Date;
}

export const CitizenProfileSchema = SchemaFactory.createForClass(CitizenProfile);
