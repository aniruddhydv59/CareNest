import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type ContactInquiryDocument = ContactInquiry & Document;

export type ContactTopic =
  | 'plans'
  | 'schemes'
  | 'verification'
  | 'security_compliance'
  | 'general';

@Schema({ collection: 'contact_inquiries', timestamps: true })
export class ContactInquiry {
  @Prop({ required: true, trim: true, minlength: 2, maxlength: 120 })
  fullName: string;

  @Prop({ required: true, lowercase: true, trim: true })
  email: string;

  @Prop({ trim: true, default: null })
  mobileNumber?: string;

  @Prop({ required: true, enum: ['plans', 'schemes', 'verification', 'security_compliance', 'general'] })
  topic: ContactTopic;

  @Prop({ required: true, minlength: 10, maxlength: 2000 })
  message: string;

  @Prop({ default: 'en', enum: ['en', 'hi'] })
  language: string;

  @Prop({ default: 'received', enum: ['received', 'reviewed', 'resolved'] })
  status: string;

  @Prop({ default: null })
  ipAddress?: string;

  @Prop({ default: null })
  userAgent?: string;

  createdAt?: Date;
  updatedAt?: Date;
}

export const ContactInquirySchema = SchemaFactory.createForClass(ContactInquiry);
ContactInquirySchema.index({ createdAt: -1 });
ContactInquirySchema.index({ email: 1 });
