import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type MemberVerificationDocument = MemberVerification & Document;

export type VerificationWorkflowStatus =
  | 'not_started'
  | 'payment_pending'
  | 'under_review'
  | 'additional_docs_required'
  | 'verified'
  | 'expired'
  | 'rejected';

export type VerificationPaymentStatus =
  | 'not_started'
  | 'payment_pending'
  | 'payment_failed'
  | 'payment_successful';

@Schema({ collection: 'member_verifications', timestamps: true })
export class MemberVerification {
  @Prop({ type: Types.ObjectId, ref: 'User', required: true, unique: true, index: true })
  citizenUserId: Types.ObjectId;

  @Prop({
    required: true,
    enum: [
      'not_started',
      'payment_pending',
      'under_review',
      'additional_docs_required',
      'verified',
      'expired',
      'rejected',
    ],
    default: 'not_started',
    index: true,
  })
  status: VerificationWorkflowStatus;

  @Prop({
    required: true,
    enum: ['not_started', 'payment_pending', 'payment_failed', 'payment_successful'],
    default: 'not_started',
    index: true,
  })
  paymentStatus: VerificationPaymentStatus;

  @Prop({ type: Types.ObjectId, ref: 'PaymentOrder', default: null })
  activePaymentOrderId?: Types.ObjectId | null;

  @Prop({ type: String, sparse: true, index: true, default: null })
  receiptReference?: string | null;

  @Prop({ type: Date, default: null })
  paidAt?: Date | null;

  @Prop({ type: Date, default: null, index: true })
  deadlineAt?: Date | null;

  @Prop({ type: Number, default: 0 })
  attemptCount: number;

  @Prop({ type: String, default: null })
  rejectionReason?: string | null;

  @Prop({ type: String, sparse: true, index: true, default: null })
  manualUtrNumber?: string | null;

  @Prop({ type: Date, default: null })
  utrSubmittedAt?: Date | null;

  @Prop({ type: String, enum: ['razorpay_checkout', 'upi_qr'], default: null })
  paymentMethod?: 'razorpay_checkout' | 'upi_qr' | null;

  @Prop({ type: Number, default: 0 })
  paidAmountInr?: number;

  @Prop({ type: Number, default: 0 })
  verifiedMembersCount?: number;

  @Prop({ type: [String], default: [] })
  processedPaymentRefs?: string[];

  @Prop({ type: String, sparse: true, index: true, default: null })
  insuranceCardId?: string | null;

  @Prop({ type: Date, default: null })
  insuranceIssuedAt?: Date | null;

  @Prop({ type: Date, default: null })
  insuranceValidUntil?: Date | null;

  createdAt?: Date;
  updatedAt?: Date;
}

export const MemberVerificationSchema = SchemaFactory.createForClass(MemberVerification);
