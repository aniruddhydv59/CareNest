import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type AdminAssignmentDocument = AdminAssignment & Document;

@Schema({ collection: 'admin_assignments', timestamps: true })
export class AdminAssignment {
  @Prop({ type: Types.ObjectId, ref: 'User', required: true, unique: true, index: true })
  adminUserId: Types.ObjectId;

  @Prop({ type: [String], default: [] })
  districtCodes: string[];

  @Prop({ type: [String], default: [] })
  schemeIds: string[];

  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  updatedBySuperAdminId: Types.ObjectId;

  createdAt?: Date;
  updatedAt?: Date;
}

export const AdminAssignmentSchema = SchemaFactory.createForClass(AdminAssignment);
