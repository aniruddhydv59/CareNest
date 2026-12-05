import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type CitizenDocumentDocument = CitizenDocument & Document;

export type DocumentCategory =
  | 'identity_proof'
  | 'address_proof'
  | 'age_proof'
  | 'photograph'
  | 'medical_documents'
  | 'income_proof'
  | 'other_documents';

export type DocumentStatus = 'uploaded' | 'accepted' | 'correction_required';

@Schema({ collection: 'citizen_documents', timestamps: true })
export class CitizenDocument {
  @Prop({ type: Types.ObjectId, ref: 'User', required: true, index: true })
  citizenUserId: Types.ObjectId;

  @Prop({ required: true, enum: ['self', 'family_member'] })
  associatedPersonType: 'self' | 'family_member';

  @Prop({ type: Types.ObjectId, ref: 'FamilyMember', default: null })
  associatedPersonId?: Types.ObjectId | null;

  @Prop({ required: true, trim: true, minlength: 2, maxlength: 120 })
  name: string;

  @Prop({
    required: true,
    enum: [
      'identity_proof',
      'address_proof',
      'age_proof',
      'photograph',
      'medical_documents',
      'income_proof',
      'other_documents',
    ],
  })
  category: DocumentCategory;

  @Prop({ type: String, default: '', maxlength: 500 })
  description?: string;

  @Prop({ required: true })
  fileName: string;

  @Prop({ required: true, enum: ['application/pdf', 'image/jpeg', 'image/png'] })
  mimeType: string;

  @Prop({ required: true, min: 1, max: 2097152 })
  fileSizeBytes: number;

  @Prop({ required: true, select: false })
  storageKey: string;

  @Prop({ required: true })
  sha256: string;

  @Prop({
    required: true,
    enum: ['uploaded', 'accepted', 'correction_required'],
    default: 'uploaded',
  })
  status: DocumentStatus;

  @Prop({ type: Date, default: null, index: true })
  deletedAt?: Date | null;

  createdAt?: Date;
  updatedAt?: Date;
}

export const CitizenDocumentSchema = SchemaFactory.createForClass(CitizenDocument);
CitizenDocumentSchema.index({ citizenUserId: 1, deletedAt: 1 });
