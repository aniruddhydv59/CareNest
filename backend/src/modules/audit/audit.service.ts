import { Injectable, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types, FilterQuery } from 'mongoose';
import {
  AuditLog,
  AuditLogDocument,
  AuditCategory,
  AuditActorRole,
  AuditStatus,
} from './schemas/audit-log.schema';

export interface CreateAuditLogInput {
  category: AuditCategory;
  eventTypeEn: string;
  eventTypeHi: string;
  actorUserId?: string | Types.ObjectId | null;
  actorRole: AuditActorRole;
  actorLabel: string;
  affectedEntity: string;
  affectedEntityId: string;
  status: AuditStatus;
  descriptionEn: string;
  descriptionHi: string;
  detailsEn?: string;
  detailsHi?: string;
  requestId?: string | null;
}

export interface QueryAuditLogsInput {
  search?: string;
  actorRole?: AuditActorRole;
  category?: AuditCategory;
  status?: AuditStatus;
  dateFrom?: string;
  dateTo?: string;
  sortDir?: 'asc' | 'desc';
  page?: number;
  pageSize?: number;
}

@Injectable()
export class AuditService {
  private readonly logger = new Logger(AuditService.name);

  constructor(
    @InjectModel(AuditLog.name)
    private readonly auditLogModel: Model<AuditLogDocument>,
  ) {}

  /**
   * Appends an immutable audit log record to the database
   */
  async record(input: CreateAuditLogInput): Promise<AuditLogDocument> {
    return this.logEvent(input);
  }

  async logEvent(input: CreateAuditLogInput): Promise<AuditLogDocument> {
    const actorUserId =
      input.actorUserId && typeof input.actorUserId === 'string'
        ? new Types.ObjectId(input.actorUserId)
        : (input.actorUserId as Types.ObjectId | null) || null;

    const log = await this.auditLogModel.create({
      category: input.category,
      eventTypeEn: input.eventTypeEn,
      eventTypeHi: input.eventTypeHi,
      actorUserId,
      actorRole: input.actorRole,
      actorLabel: input.actorLabel,
      affectedEntity: input.affectedEntity,
      affectedEntityId: input.affectedEntityId,
      status: input.status,
      descriptionEn: input.descriptionEn,
      descriptionHi: input.descriptionHi,
      detailsEn: input.detailsEn || '',
      detailsHi: input.detailsHi || '',
      requestId: input.requestId || null,
    });

    this.logger.log(
      `[AUDIT_LOG] [${input.category}] ${input.eventTypeEn} by ${input.actorRole}:${input.actorLabel} on ${input.affectedEntity}:${input.affectedEntityId} (${input.status})`,
    );

    return log;
  }

  /**
   * Queries immutable audit logs with multi-field filtering and pagination
   */
  async queryLogs(query: QueryAuditLogsInput) {
    const filter: FilterQuery<AuditLogDocument> = {};

    if (query.category) {
      filter.category = query.category;
    }

    if (query.actorRole) {
      filter.actorRole = query.actorRole;
    }

    if (query.status) {
      filter.status = query.status;
    }

    if (query.dateFrom || query.dateTo) {
      filter.createdAt = {};
      if (query.dateFrom) {
        filter.createdAt.$gte = new Date(query.dateFrom);
      }
      if (query.dateTo) {
        filter.createdAt.$lte = new Date(query.dateTo);
      }
    }

    if (query.search) {
      const regex = new RegExp(query.search.trim(), 'i');
      filter.$or = [
        { eventTypeEn: regex },
        { descriptionEn: regex },
        { actorLabel: regex },
        { affectedEntity: regex },
        { affectedEntityId: regex },
      ];
    }

    const page = Math.max(1, Number(query.page) || 1);
    const pageSize = Math.min(100, Math.max(1, Number(query.pageSize) || 20));
    const skip = (page - 1) * pageSize;
    const sortOrder = query.sortDir === 'asc' ? 1 : -1;

    const [items, totalCount] = await Promise.all([
      this.auditLogModel
        .find(filter)
        .sort({ createdAt: sortOrder })
        .skip(skip)
        .limit(pageSize)
        .lean()
        .exec(),
      this.auditLogModel.countDocuments(filter),
    ]);

    return {
      items,
      pagination: {
        page,
        pageSize,
        totalCount,
        totalPages: Math.ceil(totalCount / pageSize),
      },
    };
  }
}
