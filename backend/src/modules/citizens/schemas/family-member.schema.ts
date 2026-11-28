import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type FamilyMemberDocument = FamilyMember & Document;

export type FamilyRelationship = 'spouse' | 'child' | 'parent' | 'sibling';

@Schema({ collection: 'family_members', timestamps: true })
export class FamilyMember {
  @Prop({ type: Types.ObjectId, ref: 'User', required: true, index: true })
  citizenUserId: Types.ObjectId;

  @Prop({ required: true, trim: true, minlength: 2, maxlength: 120 })
  fullName: string;

  @Prop({
    required: true,
    enum: ['spouse', 'child', 'parent', 'sibling'],
  })
  relationship: FamilyRelationship;

  @Prop({ required: true, match: /^\d{4}-\d{2}-\d{2}$/ })
  dateOfBirth: string;

  @Prop({
    required: true,
    enum: ['female', 'male', 'other', 'prefer_not_to_say'],
  })
  gender: string;

  @Prop({ type: String, default: null, trim: true })
  mobileNumber?: string | null;

  @Prop({ type: String, default: null, lowercase: true, trim: true })
  email?: string | null;

  @Prop({ type: Date, default: null, index: true })
  deletedAt?: Date | null;

  createdAt?: Date;
  updatedAt?: Date;
}

export const FamilyMemberSchema = SchemaFactory.createForClass(FamilyMember);
FamilyMemberSchema.index({ citizenUserId: 1, deletedAt: 1 });
