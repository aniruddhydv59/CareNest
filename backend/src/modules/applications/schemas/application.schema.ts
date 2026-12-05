import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type ApplicationDocument = Application & Document;

export type ApplicationStatus =
  | 'submitted'
  | 'under_review'
  | 'additional_documents_required'
  | 'documents_resubmitted'
  | 'approved'
  | 'rejected';

export const ALLOWED_STATUS_TRANSITIONS: Record<ApplicationStatus, ApplicationStatus[]> = {
  submitted: ['under_review'],
  under_review: ['additional_documents_required', 'approved', 'rejected'],
  additional_documents_required: ['documents_resubmitted', 'under_review', 'rejected'],
  documents_resubmitted: ['under_review'],
  approved: [],
  rejected: [],
};

@Schema({ _id: false })
export class DocumentReviewItem {
  @Prop({ type: String, required: true })
  documentId: string;

  @Prop({ type: String, required: true })
  documentName: string;

  @Prop({ type: String, default: '' })
  category: string;

  @Prop({
    type: String,
    enum: ['pending_review', 'accepted', 'correction_required'],
    default: 'pending_review',
  })
  status: 'pending_review' | 'accepted' | 'correction_required';

  @Prop({ type: String, default: null })
  reason?: string | null;

  @Prop({ type: Types.ObjectId, ref: 'User', default: null })
  reviewedByAdminId?: Types.ObjectId | null;

  @Prop({ type: Date, default: null })
  reviewedAt?: Date | null;
}

@Schema({ _id: false })
export class AdditionalDocRequestItem {
  @Prop({ type: String, required: true })
  requestId: string;

  @Prop({ type: String, required: true })
  documentName: string;

  @Prop({ type: String, required: true })
  instruction: string;

  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  requestedByAdminId: Types.ObjectId;

  @Prop({ type: Date, default: () => new Date() })
  requestedAt: Date;

  @Prop({ type: String, enum: ['requested', 'fulfilled'], default: 'requested' })
  status: 'requested' | 'fulfilled';
}

@Schema({ _id: false })
export class StatusHistoryItem {
  @Prop({ type: String, default: null })
  fromStatus?: string | null;

  @Prop({ type: String, required: true })
  toStatus: string;

  @Prop({ type: String, default: null })
  reason?: string | null;

  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  actorUserId: Types.ObjectId;

  @Prop({ type: String, required: true })
  actorRole: string;

  @Prop({ type: Date, default: () => new Date() })
  timestamp: Date;
}

@Schema({ collection: 'applications', timestamps: true })
export class Application {
  @Prop({ type: String, required: true, unique: true, index: true })
  referenceId: string;

  @Prop({ type: Types.ObjectId, ref: 'User', required: true, index: true })
  citizenUserId: Types.ObjectId;

  @Prop({ type: String, required: true })
  citizenName: string;

  @Prop({ type: String, default: '' })
  citizenMobile: string;

  @Prop({ type: String, required: true })
  state: string;

  @Prop({ type: String, required: true, index: true })
  district: string;

  @Prop({ type: String, required: true, index: true })
  schemeId: string;

  @Prop({ type: String, required: true })
  schemeName: string;

  @Prop({
    type: String,
    required: true,
    enum: [
      'submitted',
      'under_review',
      'additional_documents_required',
      'documents_resubmitted',
      'approved',
      'rejected',
    ],
    default: 'submitted',
    index: true,
  })
  status: ApplicationStatus;

  @Prop({ type: [DocumentReviewItem], default: [] })
  documentReviews: DocumentReviewItem[];

  @Prop({ type: [AdditionalDocRequestItem], default: [] })
  additionalDocRequests: AdditionalDocRequestItem[];

  @Prop({ type: [StatusHistoryItem], default: [] })
  statusHistory: StatusHistoryItem[];

  @Prop({ type: Date, default: () => new Date() })
  submittedAt: Date;

  @Prop({ type: Date, default: null })
  reviewedAt?: Date | null;

  createdAt?: Date;
  updatedAt?: Date;
}

export const ApplicationSchema = SchemaFactory.createForClass(Application);

ApplicationSchema.index({ district: 1, schemeId: 1, status: 1, submittedAt: -1 });
ApplicationSchema.index({ citizenUserId: 1, createdAt: -1 });
