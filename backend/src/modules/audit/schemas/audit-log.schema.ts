import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type AuditLogDocument = AuditLog & Document;

export type AuditCategory =
  | 'admin_status'
  | 'assignment'
  | 'application_workflow'
  | 'document_review'
  | 'settings'
  | 'profile'
  | 'auth'
  | 'payment';

export type AuditActorRole = 'citizen' | 'admin' | 'super_admin' | 'system';

export type AuditStatus =
  | 'completed'
  | 'conflict_confirmed'
  | 'correction_requested'
  | 'rejected'
  | 'info';

@Schema({ collection: 'audit_logs', timestamps: { createdAt: true, updatedAt: false } })
export class AuditLog {
  @Prop({
    type: String,
    required: true,
    enum: [
      'admin_status',
      'assignment',
      'application_workflow',
      'document_review',
      'settings',
      'profile',
      'auth',
      'payment',
    ],
    index: true,
  })
  category: AuditCategory;

  @Prop({ type: String, required: true })
  eventTypeEn: string;

  @Prop({ type: String, required: true })
  eventTypeHi: string;

  @Prop({ type: Types.ObjectId, ref: 'User', default: null, index: true })
  actorUserId: Types.ObjectId | null;

  @Prop({
    type: String,
    required: true,
    enum: ['citizen', 'admin', 'super_admin', 'system'],
    index: true,
  })
  actorRole: AuditActorRole;

  @Prop({ type: String, required: true })
  actorLabel: string;

  @Prop({ type: String, required: true })
  affectedEntity: string;

  @Prop({ type: String, required: true, index: true })
  affectedEntityId: string;

  @Prop({
    type: String,
    required: true,
    enum: ['completed', 'conflict_confirmed', 'correction_requested', 'rejected', 'info'],
    index: true,
  })
  status: AuditStatus;

  @Prop({ type: String, required: true })
  descriptionEn: string;

  @Prop({ type: String, required: true })
  descriptionHi: string;

  @Prop({ type: String, default: '' })
  detailsEn: string;

  @Prop({ type: String, default: '' })
  detailsHi: string;

  @Prop({ type: String, default: null })
  requestId: string | null;

  createdAt?: Date;
}

export const AuditLogSchema = SchemaFactory.createForClass(AuditLog);

AuditLogSchema.index({ createdAt: -1 });
AuditLogSchema.index({ category: 1, actorRole: 1, status: 1, createdAt: -1 });
