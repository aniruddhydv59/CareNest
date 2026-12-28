import {
  Injectable,
  Inject,
  Optional,
  NotFoundException,
  ForbiddenException,
  ConflictException,
  BadRequestException,
  Logger,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import * as crypto from 'crypto';
import { buildIsoDateRangeFilter, escapeRegex } from '@/common/utils/regex.util';
import {
  Application,
  ApplicationDocument,
} from './schemas/application.schema';
import {
  AdminAssignment,
  AdminAssignmentDocument,
} from '@/modules/super-admin/schemas/admin-assignment.schema';
import { User, UserDocument } from '@/modules/auth/schemas/user.schema';
import {
  CitizenDocument,
  CitizenDocumentDocument,
} from '@/modules/citizens/schemas/citizen-document.schema';
import {
  HealthScheme,
  HealthSchemeDocument,
} from '@/modules/catalog/schemas/health-scheme.schema';
import {
  MemberVerification,
  MemberVerificationDocument,
} from '@/modules/verification/schemas/member-verification.schema';
import {
  DOCUMENT_STORAGE_PORT,
  DocumentStoragePort,
} from '@/infrastructure/integrations/ports/document-storage.port';
import { resolveStorageDownloadPayload } from '@/infrastructure/storage/document-stream.util';
import { AuditService } from '@/modules/audit/audit.service';
import { ContactMailService } from '@/infrastructure/mail/contact-mail.service';
import { AdminScope } from './guards/admin-scope.guard';
import { QueryApplicationsDto } from './dto/query-applications.dto';
import { ReviewDocumentDto } from './dto/review-document.dto';
import { AdditionalDocRequestDto } from './dto/additional-doc-request.dto';
import { TransitionStatusDto } from './dto/transition-status.dto';
import { AuthenticatedUser } from '@/common/decorators/current-user.decorator';

/**
 * Swasth Bharat Yojna Non-Negotiable Allowed Workflow Transitions
 */
export const ALLOWED_STATUS_TRANSITIONS: Record<string, string[]> = {
  submitted: ['under_review'],
  under_review: ['additional_documents_required', 'approved', 'rejected'],
  additional_documents_required: ['documents_resubmitted', 'under_review', 'rejected'],
  documents_resubmitted: ['under_review'],
  approved: [], // Terminal state
  rejected: [], // Terminal state
};

@Injectable()
export class ApplicationsService {
  private readonly logger = new Logger(ApplicationsService.name);

  constructor(
    @InjectModel(Application.name)
    private readonly applicationModel: Model<ApplicationDocument>,
    @InjectModel(AdminAssignment.name)
    private readonly assignmentModel: Model<AdminAssignmentDocument>,
    @InjectModel(User.name)
    private readonly userModel: Model<UserDocument>,
    private readonly auditService: AuditService,
    @Optional()
    @InjectModel(CitizenDocument.name)
    private readonly citizenDocumentModel?: Model<CitizenDocumentDocument>,
    @Optional()
    @Inject(DOCUMENT_STORAGE_PORT)
    private readonly storageAdapter?: DocumentStoragePort,
    @Optional()
    @InjectModel(HealthScheme.name)
    private readonly schemeModel?: Model<HealthSchemeDocument>,
    @Optional()
    @InjectModel(MemberVerification.name)
    private readonly verificationModel?: Model<MemberVerificationDocument>,
    @Optional()
    private readonly mailService?: ContactMailService,
  ) {}

  /**
   * Helper: Validates whether an application falls within the admin's assigned District and Scheme scope
   */
  private checkScope(app: ApplicationDocument, adminScope: AdminScope): void {
    if (adminScope.districtCodes.includes('*') && adminScope.schemeIds.includes('*')) {
      return; // Super Admin bypass
    }

    const districtMatch = adminScope.districtCodes.includes(app.district);
    const schemeMatch = adminScope.schemeIds.includes(app.schemeId);

    if (!districtMatch || !schemeMatch) {
      throw new ForbiddenException(
        `ADMIN_SCOPE_FORBIDDEN: You do not have administrative authority for District "${app.district}" and Scheme "${app.schemeId}".`,
      );
    }
  }

  /**
   * Helper: Builds scoped MongoDB filter
   */
  private buildScopeFilter(adminScope: AdminScope): Record<string, any> {
    if (adminScope.districtCodes.includes('*') && adminScope.schemeIds.includes('*')) {
      return {};
    }

    return {
      district: { $in: adminScope.districtCodes },
      schemeId: { $in: adminScope.schemeIds },
    };
  }

  /**
   * Retrieves operational dashboard metrics scoped strictly to assigned District + Scheme
   */
  async getDashboardMetrics(adminScope: AdminScope) {
    const scopeFilter = this.buildScopeFilter(adminScope);

    const [
      totalApplications,
      submitted,
      underReview,
      additionalDocsRequired,
      approved,
      rejected,
      recentApplications,
    ] = await Promise.all([
      this.applicationModel.countDocuments(scopeFilter).exec(),
      this.applicationModel.countDocuments({ ...scopeFilter, status: 'submitted' }).exec(),
      this.applicationModel.countDocuments({ ...scopeFilter, status: 'under_review' }).exec(),
      this.applicationModel
        .countDocuments({ ...scopeFilter, status: 'additional_documents_required' })
        .exec(),
      this.applicationModel.countDocuments({ ...scopeFilter, status: 'approved' }).exec(),
      this.applicationModel.countDocuments({ ...scopeFilter, status: 'rejected' }).exec(),
      this.applicationModel
        .find(scopeFilter)
        .sort({ submittedAt: -1 })
        .limit(5)
        .lean()
        .exec(),
    ]);

    return {
      metrics: {
        totalApplications,
        submitted,
        underReview,
        additionalDocsRequired,
        approved,
        rejected,
      },
      recentApplications,
    };
  }

  /**
   * Alias for findApplications to support getApplications
   */
  async getApplications(adminScope: AdminScope, query: QueryApplicationsDto) {
    return this.findApplications(query, adminScope);
  }

  /**
   * Queries paginated applications strictly scoped to admin's assigned District + Scheme
   */
  async findApplications(query: QueryApplicationsDto, adminScope: AdminScope) {
    const filter = this.buildScopeFilter(adminScope);

    if (query.status) {
      filter.status = query.status;
    }

    if (query.schemeId) {
      // If admin specified schemeId, verify it's within assigned scope
      if (!adminScope.schemeIds.includes('*') && !adminScope.schemeIds.includes(query.schemeId)) {
        // Return empty result set gracefully if querying unassigned scheme
        filter.schemeId = '__none__';
      } else {
        filter.schemeId = query.schemeId;
      }
    }

    if (query.search) {
      const searchRegex = new RegExp(escapeRegex(query.search.trim()), 'i');
      filter.$or = [
        { referenceId: searchRegex },
        { citizenName: searchRegex },
        { citizenMobile: searchRegex },
      ];
    }

    const dateRange = buildIsoDateRangeFilter(query.dateFrom, query.dateTo);
    if (dateRange) {
      filter.submittedAt = dateRange;
    }

    const page = Math.max(1, query.page || 1);
    const pageSize = Math.min(100, Math.max(1, query.pageSize || 20));
    const skip = (page - 1) * pageSize;

    const sortField = query.sortBy || 'submittedAt';
    const sortOrder = query.sortDir === 'asc' ? 1 : -1;

    const [items, total] = await Promise.all([
      this.applicationModel
        .find(filter)
        .sort({ [sortField]: sortOrder })
        .skip(skip)
        .limit(pageSize)
        .lean()
        .exec(),
      this.applicationModel.countDocuments(filter).exec(),
    ]);

    return {
      items,
      pagination: {
        page,
        pageSize,
        total,
        totalPages: Math.ceil(total / pageSize),
      },
    };
  }

  /**
   * Retrieves single application detail with strict District + Scheme boundary enforcement
   */
  async getApplicationById(id: string, adminScope: AdminScope): Promise<ApplicationDocument> {
    const isObjectId = Types.ObjectId.isValid(id);
    const filter = isObjectId ? { $or: [{ _id: id }, { referenceId: id }] } : { referenceId: id };

    const app = await this.applicationModel.findOne(filter);
    if (!app) {
      throw new NotFoundException(`Application with ID or Reference "${id}" not found.`);
    }

    this.checkScope(app, adminScope);
    return app;
  }

  /**
   * Streams an application's attached citizen document from GridFS/local storage
   * strictly within the admin's assigned District + Scheme scope (or Super Admin oversight).
   */
  async getApplicationDocumentDownloadPayload(
    appId: string,
    docId: string,
    adminScope: AdminScope,
  ) {
    const app = await this.getApplicationById(appId, adminScope);
    const attachedDoc = app.documentReviews.find((d) => d.documentId === docId);
    if (!attachedDoc) {
      throw new NotFoundException(
        `Document "${docId}" is not attached to application "${app.referenceId}".`,
      );
    }

    if (!this.citizenDocumentModel || !Types.ObjectId.isValid(docId)) {
      throw new NotFoundException(`Document "${docId}" file record not found.`);
    }

    const doc = await this.citizenDocumentModel
      .findOne({
        _id: new Types.ObjectId(docId),
        citizenUserId: app.citizenUserId,
        deletedAt: null,
      })
      .select('+storageKey');

    if (!doc) {
      throw new NotFoundException(
        `Uploaded file for document "${attachedDoc.documentName}" could not be found.`,
      );
    }

    return resolveStorageDownloadPayload(
      this.storageAdapter,
      doc.storageKey,
      doc.fileName,
      doc.mimeType,
    );
  }

  /**
   * Reviews an uploaded document (accept or require correction with mandatory reason)
   */
  async reviewDocument(
    id: string,
    docId: string,
    dto: ReviewDocumentDto,
    adminUser: AuthenticatedUser,
    adminScope: AdminScope,
  ) {
    const app = await this.getApplicationById(id, adminScope);

    const docIndex = app.documentReviews.findIndex((d) => d.documentId === docId);
    if (docIndex === -1) {
      throw new NotFoundException(`Document "${docId}" not found in application "${app.referenceId}".`);
    }

    const existingReview = app.documentReviews[docIndex];
    if (existingReview.status === dto.decision && (!dto.reason || existingReview.reason === dto.reason)) {
      throw new ConflictException(
        `Document "${existingReview.documentName}" has already been marked as "${dto.decision}".`,
      );
    }

    const updatedDocReviews = [...app.documentReviews];
    updatedDocReviews[docIndex] = {
      ...existingReview,
      status: dto.decision,
      reason: dto.decision === 'correction_required' ? dto.reason : undefined,
      reviewedByAdminId: new Types.ObjectId(adminUser.userId),
      reviewedAt: new Date(),
    };

    app.documentReviews = updatedDocReviews;
    await app.save();

    await this.auditService.record({
      category: 'document_review',
      eventTypeEn: `Document Reviewed: ${existingReview.documentName}`,
      eventTypeHi: `दस्तावेज़ समीक्षा: ${existingReview.documentName}`,
      actorUserId: adminUser.userId,
      actorRole: adminUser.role as any,
      actorLabel: adminUser.email || (adminUser as any).displayName || adminUser.userId,
      affectedEntity: 'applications',
      affectedEntityId: app.referenceId,
      status: dto.decision === 'accepted' ? 'completed' : 'correction_requested',
      descriptionEn: `Admin reviewed document "${existingReview.documentName}" with decision "${dto.decision}".`,
      descriptionHi: `प्रशासक ने निर्णय "${dto.decision}" के साथ दस्तावेज़ "${existingReview.documentName}" की समीक्षा की।`,
      detailsEn: dto.reason || '',
    });

    return app;
  }

  /**
   * Requests an additional document from the citizen and triggers status transition if needed
   */
  async requestAdditionalDocument(
    id: string,
    dto: AdditionalDocRequestDto,
    adminUser: AuthenticatedUser,
    adminScope: AdminScope,
  ) {
    const app = await this.getApplicationById(id, adminScope);

    const newRequest = {
      requestId: `REQ-${Date.now().toString().slice(-6)}-${Math.random().toString(36).substring(2, 5).toUpperCase()}`,
      documentName: dto.documentName,
      instruction: dto.instruction,
      requestedByAdminId: new Types.ObjectId(adminUser.userId),
      requestedAt: new Date(),
      status: 'requested' as const,
    };

    app.additionalDocRequests.push(newRequest);

    // If application is under_review, auto-transition to additional_documents_required
    if (app.status === 'under_review') {
      const fromStatus = app.status;
      app.status = 'additional_documents_required';
      app.statusHistory.push({
        fromStatus,
        toStatus: 'additional_documents_required',
        reason: `Additional document requested: ${dto.documentName}`,
        actorUserId: new Types.ObjectId(adminUser.userId),
        actorRole: adminUser.role,
        timestamp: new Date(),
      });
    }

    await app.save();

    await this.auditService.record({
      category: 'application_workflow',
      eventTypeEn: `Additional Document Requested: ${dto.documentName}`,
      eventTypeHi: `अतिरिक्त दस्तावेज़ का अनुरोध किया गया: ${dto.documentName}`,
      actorUserId: adminUser.userId,
      actorRole: adminUser.role as any,
      actorLabel: adminUser.email || (adminUser as any).displayName || adminUser.userId,
      affectedEntity: 'applications',
      affectedEntityId: app.referenceId,
      status: 'correction_requested',
      descriptionEn: `Admin requested additional document "${dto.documentName}".`,
      descriptionHi: `प्रशासक ने अतिरिक्त दस्तावेज़ "${dto.documentName}" का अनुरोध किया।`,
      detailsEn: dto.instruction,
    });

    this.notifyCitizenByEmail(app, 'additional_documents_required', `${dto.documentName}: ${dto.instruction}`);

    return app;
  }

  /**
   * Enforces ALLOWED_STATUS_TRANSITIONS and records status history + audit log
   */
  async transitionStatus(
    id: string,
    dto: TransitionStatusDto,
    adminUser: AuthenticatedUser,
    adminScope: AdminScope,
  ) {
    const app = await this.getApplicationById(id, adminScope);

    const allowedNext = ALLOWED_STATUS_TRANSITIONS[app.status] || [];
    if (!allowedNext.includes(dto.toStatus)) {
      throw new ConflictException(
        `INVALID_TRANSITION: Cannot transition application from "${app.status}" to "${dto.toStatus}". Allowed transitions from "${app.status}": [${allowedNext.join(', ')}].`,
      );
    }

    if (dto.toStatus === 'rejected' && (!dto.reason || dto.reason.trim().length < 5)) {
      throw new BadRequestException('A reason of at least 5 characters is mandatory when rejecting an application.');
    }

    const fromStatus = app.status;
    app.status = dto.toStatus;

    app.statusHistory.push({
      fromStatus,
      toStatus: dto.toStatus,
      reason: dto.reason,
      actorUserId: new Types.ObjectId(adminUser.userId),
      actorRole: adminUser.role,
      timestamp: new Date(),
    });

    await app.save();

    await this.auditService.record({
      category: 'application_workflow',
      eventTypeEn: `Status Transition: ${fromStatus} -> ${dto.toStatus}`,
      eventTypeHi: `स्थिति परिवर्तन: ${fromStatus} -> ${dto.toStatus}`,
      actorUserId: adminUser.userId,
      actorRole: adminUser.role as any,
      actorLabel: adminUser.email || (adminUser as any).displayName || adminUser.userId,
      affectedEntity: 'applications',
      affectedEntityId: app.referenceId,
      status: dto.toStatus === 'rejected' ? 'rejected' : 'completed',
      descriptionEn: `Application status transitioned from ${fromStatus} to ${dto.toStatus}.`,
      descriptionHi: `आवेदन की स्थिति ${fromStatus} से ${dto.toStatus} में बदल दी गई।`,
      detailsEn: dto.reason || '',
    });

    if (dto.toStatus === 'approved' || dto.toStatus === 'rejected' || dto.toStatus === 'additional_documents_required') {
      this.notifyCitizenByEmail(app, dto.toStatus, dto.reason);
    }

    return app;
  }

  private notifyCitizenByEmail(
    app: ApplicationDocument,
    status: string,
    reason?: string,
  ): void {
    if (!this.mailService || !this.userModel || typeof this.userModel.findById !== 'function') {
      return;
    }
    this.userModel
      .findById(app.citizenUserId)
      .select('email displayName')
      .lean()
      .exec()
      .then((citizen) => {
        if (citizen?.email) {
          return this.mailService?.sendApplicationStatusEmail({
            toEmail: citizen.email,
            citizenName: citizen.displayName || app.citizenName,
            referenceId: app.referenceId,
            schemeName: app.schemeName,
            status,
            reason,
          });
        }
        return undefined;
      })
      .catch(() => {});
  }

  /**
   * Allows citizen to attach/re-upload a document and resubmit when status is additional_documents_required.
   */
  async resubmitCitizenApplication(
    citizenUserId: string,
    referenceOrId: string,
    dto: { documentId: string; documentName: string; category?: string; note?: string },
    user: AuthenticatedUser,
  ) {
    if (!Types.ObjectId.isValid(citizenUserId)) {
      throw new NotFoundException('Application not found.');
    }

    const isObjectId = Types.ObjectId.isValid(referenceOrId);
    const app = await this.applicationModel.findOne({
      citizenUserId: new Types.ObjectId(citizenUserId),
      ...(isObjectId
        ? { $or: [{ _id: new Types.ObjectId(referenceOrId) }, { referenceId: referenceOrId }] }
        : { referenceId: referenceOrId }),
    });

    if (!app) {
      throw new NotFoundException(`Application "${referenceOrId}" was not found for your account.`);
    }

    if (app.status !== 'additional_documents_required') {
      throw new ConflictException(
        'Documents can only be resubmitted when additional documents are requested.',
      );
    }

    if (this.citizenDocumentModel) {
      if (!Types.ObjectId.isValid(dto.documentId)) {
        throw new BadRequestException('Invalid document identifier.');
      }
      const owned = await this.citizenDocumentModel.countDocuments({
        _id: new Types.ObjectId(dto.documentId),
        citizenUserId: new Types.ObjectId(citizenUserId),
        deletedAt: null,
      });
      if (owned < 1) {
        throw new ForbiddenException('Access denied: Document does not belong to your account.');
      }
    }

    const existingDoc = app.documentReviews.find((d) => d.documentId === dto.documentId);
    if (existingDoc) {
      existingDoc.status = 'pending_review';
      existingDoc.reason = null;
    } else {
      app.documentReviews.push({
        documentId: dto.documentId,
        documentName: dto.documentName,
        category: dto.category || 'general',
        status: 'pending_review',
        reason: null,
      });
    }

    for (const reqItem of app.additionalDocRequests) {
      if (reqItem.status === 'requested') {
        reqItem.status = 'fulfilled';
      }
    }

    const fromStatus = app.status;
    app.status = 'documents_resubmitted';
    app.statusHistory.push({
      fromStatus,
      toStatus: 'documents_resubmitted',
      reason: dto.note?.trim() || `Citizen resubmitted document: ${dto.documentName}`,
      actorUserId: new Types.ObjectId(citizenUserId),
      actorRole: user.role,
      timestamp: new Date(),
    });

    await app.save();

    await this.auditService.record({
      category: 'application_workflow',
      eventTypeEn: `Documents Resubmitted: ${app.referenceId}`,
      eventTypeHi: `दस्तावेज़ पुनः जमा किए गए: ${app.referenceId}`,
      actorUserId: citizenUserId,
      actorRole: 'citizen',
      actorLabel: user.mobileNumber || user.email || citizenUserId,
      affectedEntity: 'applications',
      affectedEntityId: app.referenceId,
      status: 'completed',
      descriptionEn: `Citizen resubmitted document "${dto.documentName}" for ${app.referenceId}.`,
      descriptionHi: `नागरिक ने ${app.referenceId} के लिए दस्तावेज़ "${dto.documentName}" पुनः जमा किया।`,
    });

    return app;
  }

  /**
   * Retrieves Admin's own profile and assigned District + Scheme scope
   */
  async getAdminProfile(adminUserId: string) {
    const user = await this.userModel.findById(new Types.ObjectId(adminUserId));
    if (!user) {
      throw new NotFoundException('Admin user record not found.');
    }

    const assignment = await this.assignmentModel.findOne({
      adminUserId: new Types.ObjectId(adminUserId),
    });

    return {
      id: user._id.toString(),
      adminCode: user.adminCode,
      displayName: user.displayName,
      email: user.email,
      contactDisplay: user.contactDisplay || user.email || '',
      role: user.role,
      status: user.status,
      lastLoginAt: user.lastLoginAt ?? null,
      assignedDistricts: assignment?.districtCodes || [],
      assignedSchemes: assignment?.schemeIds || [],
    };
  }

  /**
   * Retrieves applications submitted by an authenticated citizen
   */
  async getCitizenApplications(citizenUserId: string) {
    if (!Types.ObjectId.isValid(citizenUserId)) {
      return [];
    }
    const apps = await this.applicationModel
      .find({ citizenUserId: new Types.ObjectId(citizenUserId) })
      .sort({ createdAt: -1 })
      .lean()
      .exec();
    return apps;
  }

  /**
   * Returns printable receipt / acknowledgement details for any scheme application owned by the citizen.
   */
  async getCitizenApplicationReceipt(citizenUserId: string, referenceOrId: string) {
    if (!Types.ObjectId.isValid(citizenUserId)) {
      throw new NotFoundException('Application receipt not found.');
    }

    const isObjectId = Types.ObjectId.isValid(referenceOrId);
    const app = await this.applicationModel
      .findOne({
        citizenUserId: new Types.ObjectId(citizenUserId),
        ...(isObjectId
          ? { $or: [{ _id: new Types.ObjectId(referenceOrId) }, { referenceId: referenceOrId }] }
          : { referenceId: referenceOrId }),
      })
      .lean()
      .exec();

    if (!app) {
      throw new NotFoundException(`Application "${referenceOrId}" was not found for your account.`);
    }

    if (app.status !== 'approved') {
      throw new ForbiddenException(
        'Scheme registration receipt is available only after Admin approval.',
      );
    }

    const approvedHistoryEntry = Array.isArray(app.statusHistory)
      ? [...app.statusHistory].reverse().find((h) => h.toStatus === 'approved')
      : null;

    const scheme = this.schemeModel
      ? await this.schemeModel
          .findOne({
            $or: [
              { code: app.schemeId.toUpperCase() },
              { slug: app.schemeId },
              { slug: app.schemeId.toLowerCase() },
            ],
          })
          .select('code slug name categoryLabel indicativeBenefitCapInr summary')
          .lean()
          .exec()
      : null;

    return {
      receiptNumber: `REC-${app.referenceId}`,
      referenceId: app.referenceId,
      schemeId: scheme?.code || app.schemeId,
      schemeSlug: scheme?.slug || app.schemeId,
      schemeName: scheme?.name || app.schemeName,
      categoryLabel: scheme?.categoryLabel || 'Health Assistance Scheme',
      coverageCapInr: scheme?.indicativeBenefitCapInr ?? 500000,
      summary: scheme?.summary || `${app.schemeName} — Citizen assistance application`,
      beneficiaryName: app.citizenName,
      citizenMobile: app.citizenMobile || '',
      state: app.state,
      district: app.district,
      status: app.status,
      submittedAt: app.submittedAt || app.createdAt || new Date(),
      approvedAt: approvedHistoryEntry?.timestamp || app.updatedAt || new Date(),
      attachedDocuments: (app.documentReviews || []).map((doc) => ({
        documentId: doc.documentId,
        documentName: doc.documentName,
        category: doc.category || 'general',
        status: doc.status,
      })),
    };
  }

  /**
   * Creates a new citizen application for a health scheme
   */
  async createCitizenApplication(
    citizenUserId: string,
    dto: {
      schemeId: string;
      schemeName: string;
      beneficiaryName?: string;
      state?: string;
      district?: string;
      documents?: { documentId: string; documentName: string; category?: string }[];
    },
    user: AuthenticatedUser,
  ) {
    if (this.verificationModel) {
      const verif = await this.verificationModel
        .findOne({ citizenUserId: new Types.ObjectId(citizenUserId) })
        .select('paymentStatus paidAmountInr')
        .lean()
        .exec();

      if (!verif || verif.paymentStatus !== 'payment_successful') {
        throw new ForbiddenException(
          'Please complete the ₹50 member profile verification payment before applying for a scheme.',
        );
      }
    }

    const randomSuffix = crypto.randomInt(100000, 1000000);
    const referenceId = `CN-APP-${new Date().getFullYear()}-${randomSuffix}`;
    const state = (dto.state || 'delhi').toLowerCase().replace(/\s+/g, '_');
    const district = (dto.district || 'south_delhi').toLowerCase().replace(/\s+/g, '_');
    const actorLabel = user.mobileNumber || user.email || 'Citizen';

    if (dto.documents?.length && this.citizenDocumentModel) {
      const requestedIds = dto.documents.map((d) => d.documentId);
      if (requestedIds.some((id) => !Types.ObjectId.isValid(id))) {
        throw new BadRequestException('Invalid attached document identifier.');
      }
      const ownedCount = await this.citizenDocumentModel.countDocuments({
        _id: { $in: requestedIds.map((id) => new Types.ObjectId(id)) },
        citizenUserId: new Types.ObjectId(citizenUserId),
        deletedAt: null,
      });
      if (ownedCount !== new Set(requestedIds).size) {
        throw new ForbiddenException(
          'Access denied: One or more attached documents do not belong to your account.',
        );
      }
    }

    const newApp = await this.applicationModel.create({
      referenceId,
      citizenUserId: new Types.ObjectId(citizenUserId),
      citizenName: dto.beneficiaryName || actorLabel,
      citizenMobile: user.mobileNumber || '',
      state,
      district,
      schemeId: dto.schemeId,
      schemeName: dto.schemeName,
      status: 'submitted',
      documentReviews: (dto.documents || []).map((doc) => ({
        documentId: doc.documentId,
        documentName: doc.documentName,
        category: doc.category || 'general',
        status: 'pending_review',
      })),
      additionalDocRequests: [],
      statusHistory: [
        {
          fromStatus: null,
          toStatus: 'submitted',
          reason: 'Application submitted online by citizen',
          actorUserId: new Types.ObjectId(user.userId),
          actorRole: 'citizen',
          timestamp: new Date(),
        },
      ],
      submittedAt: new Date(),
    });

    await this.auditService.logEvent({
      category: 'application_workflow',
      eventTypeEn: 'Application Submitted',
      eventTypeHi: 'आवेदन प्रस्तुत',
      actorRole: 'citizen',
      actorUserId: user.userId,
      actorLabel,
      affectedEntity: 'applications',
      affectedEntityId: newApp._id.toString(),
      status: 'completed',
      descriptionEn: `Citizen submitted application ${referenceId} for ${dto.schemeName}`,
      descriptionHi: `नागरिक ने ${dto.schemeName} के लिए आवेदन ${referenceId} प्रस्तुत किया`,
      detailsEn: `District: ${district}, State: ${state}`,
      detailsHi: `जिला: ${district}, राज्य: ${state}`,
    });

    return newApp;
  }
}
