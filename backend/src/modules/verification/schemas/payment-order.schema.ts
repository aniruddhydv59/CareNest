import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type PaymentOrderDocument = PaymentOrder & Document;

export type OrderStatus = 'created' | 'pending' | 'successful' | 'failed';

@Schema({ collection: 'payment_orders', timestamps: true })
export class PaymentOrder {
  @Prop({ type: Types.ObjectId, ref: 'User', required: true, index: true })
  citizenUserId: Types.ObjectId;

  @Prop({ required: true, default: 'member_profile_verification' })
  purpose: string;

  @Prop({ required: true, default: 50 })
  amountInr: number;

  @Prop({ required: true, default: 'INR' })
  currency: string;

  @Prop({
    required: true,
    enum: ['created', 'pending', 'successful', 'failed'],
    default: 'created',
    index: true,
  })
  status: OrderStatus;

  @Prop({ required: true, unique: true, index: true })
  idempotencyKey: string;

  @Prop({ type: String, sparse: true, index: true, default: null })
  gatewayOrderId?: string | null;

  @Prop({ type: String, sparse: true, index: true, default: null })
  gatewayPaymentId?: string | null;

  @Prop({ type: String, sparse: true, index: true, default: null })
  receiptNumber?: string | null;

  @Prop({
    type: String,
    enum: ['webhook', 'signature', 'gateway_poll', 'dev_simulation', null],
    default: null,
  })
  verifiedVia?: 'webhook' | 'signature' | 'gateway_poll' | 'dev_simulation' | null;

  @Prop({ type: Date, default: null })
  paidAt?: Date | null;

  createdAt?: Date;
  updatedAt?: Date;
}

export const PaymentOrderSchema = SchemaFactory.createForClass(PaymentOrder);
