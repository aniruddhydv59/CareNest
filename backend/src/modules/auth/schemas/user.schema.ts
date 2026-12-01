import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type UserDocument = User & Document;

export type UserRole = 'citizen' | 'admin' | 'super_admin';
export type UserStatus = 'active' | 'inactive' | 'locked';

@Schema({ collection: 'users', timestamps: true })
export class User {
  @Prop({
    required: true,
    enum: ['citizen', 'admin', 'super_admin'],
    index: true,
  })
  role: UserRole;

  @Prop({
    required: true,
    enum: ['active', 'inactive', 'locked'],
    default: 'active',
    index: true,
  })
  status: UserStatus;

  @Prop({
    type: String,
    trim: true,
    default: null,
  })
  mobileNumber?: string | null;

  @Prop({
    type: String,
    lowercase: true,
    trim: true,
    default: null,
  })
  email?: string | null;

  @Prop({
    type: String,
    select: false,
    default: null,
  })
  passwordHash?: string | null;

  @Prop({
    type: String,
    sparse: true,
    index: true,
    default: null,
  })
  adminCode?: string | null;

  @Prop({
    type: String,
    sparse: true,
    index: true,
    default: null,
  })
  superAdminCode?: string | null;

  @Prop({
    type: String,
    default: '',
  })
  displayName: string;

  @Prop({
    type: String,
    trim: true,
    default: null,
  })
  contactDisplay?: string | null;

  @Prop({
    type: Date,
    default: null,
  })
  lastLoginAt?: Date | null;

  @Prop({
    type: Date,
    default: null,
  })
  deletedAt?: Date | null;

  createdAt?: Date;
  updatedAt?: Date;
}

export const UserSchema = SchemaFactory.createForClass(User);

// Ensure unique mobile numbers for active citizens
UserSchema.index(
  { mobileNumber: 1 },
  { unique: true, partialFilterExpression: { mobileNumber: { $type: 'string' } } },
);

// Ensure unique emails for admin and super admin
UserSchema.index(
  { email: 1 },
  { unique: true, partialFilterExpression: { email: { $type: 'string' } } },
);
