import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ConflictException,
  Optional,
  Logger,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { User, UserDocument } from '@/modules/auth/schemas/user.schema';
import {
  AdminAssignment,
  AdminAssignmentDocument,
} from './schemas/admin-assignment.schema';
import {
  PlatformSettings,
  PlatformSettingsDocument,
} from './schemas/platform-settings.schema';
import {
  Application,
  ApplicationDocument,
} from '@/modules/applications/schemas/application.schema';
import {
  HealthScheme,
  HealthSchemeDocument,
  type HealthSchemeCategory,
} from '@/modules/catalog/schemas/health-scheme.schema';
import { AuditService } from '@/modules/audit/audit.service';
import { AuthenticatedUser } from '@/common/decorators/current-user.decorator';
import * as argon2 from 'argon2';
import { QueryAdminsDto } from './dto/query-admins.dto';
import { CreateAdminDto } from './dto/create-admin.dto';
import { AssignAdminDto } from './dto/assign-admin.dto';
import { UpdatePlatformSettingsDto } from './dto/update-platform-settings.dto';
import { UpdateSuperAdminProfileDto } from './dto/update-super-admin-profile.dto';
import { QueryAuditLogsDto } from './dto/query-audit-logs.dto';
import { CreateSuperAdminSchemeDto } from './dto/create-scheme.dto';
import { escapeRegex } from '@/common/utils/regex.util';

export interface PaginatedAdminsResult {
  items: Array<Record<string, any>>;
  pagination: {
    page: number;
    pageSize: number;
    total: number;
    totalPages: number;
  };
}

@Injectable()
export class SuperAdminService {
  private readonly logger = new Logger(SuperAdminService.name);

  constructor(
    @InjectModel(User.name)
    private readonly userModel: Model<UserDocument>,
    @InjectModel(AdminAssignment.name)
    private readonly assignmentModel: Model<AdminAssignmentDocument>,
    @InjectModel(PlatformSettings.name)
    private readonly settingsModel: Model<PlatformSettingsDocument>,
    @InjectModel(Application.name)
    private readonly applicationModel: Model<ApplicationDocument>,
    private readonly auditService: AuditService,
    @Optional()
    @InjectModel(HealthScheme.name)
    private readonly schemeModel?: Model<HealthSchemeDocument>,
  ) {}

  /**
   * Retrieves platform-wide governance counts, user metrics, and application volume
   */
  async getDashboard() {
    const [
      totalCitizens,
      totalAdmins,
      activeAdmins,
      inactiveAdmins,
      totalApplications,
      submittedCount,
      underReviewCount,
      additionalDocsCount,
      approvedCount,
      rejectedCount,
      recentAuditLogs,
    ] = await Promise.all([
      this.userModel.countDocuments({ role: 'citizen' }).exec(),
      this.userModel.countDocuments({ role: 'admin' }).exec(),
      this.userModel.countDocuments({ role: 'admin', status: 'active' }).exec(),
      this.userModel.countDocuments({ role: 'admin', status: 'inactive' }).exec(),
      this.applicationModel.countDocuments().exec(),
      this.applicationModel
        .countDocuments({ status: { $in: ['submitted', 'documents_resubmitted'] } })
        .exec(),
      this.applicationModel.countDocuments({ status: 'under_review' }).exec(),
      this.applicationModel.countDocuments({ status: 'additional_documents_required' }).exec(),
      this.applicationModel.countDocuments({ status: 'approved' }).exec(),
      this.applicationModel.countDocuments({ status: 'rejected' }).exec(),
      this.auditService.queryLogs({ pageSize: 5, sortDir: 'desc' }),
    ]);

    return {
      platformMetrics: {
        totalCitizens,
        totalAdmins,
        activeAdmins,
        inactiveAdmins,
        totalApplications,
        totalAuditLogs: recentAuditLogs.pagination.totalCount,
        statusCounts: {
          submitted: submittedCount,
          underReview: underReviewCount,
          additionalDocsRequired: additionalDocsCount,
          approved: approvedCount,
          rejected: rejectedCount,
        },
      },
      recentActivity: recentAuditLogs.items,
    };
  }

  /**
   * Lists administrators with pagination, status filtering, and effective district/scheme scopes
   */
  async getAdmins(query: QueryAdminsDto): Promise<PaginatedAdminsResult> {
    const filter: Record<string, any> = { role: 'admin' };

    if (query.status) {
      filter.status = query.status;
    }

    if (query.search) {
      const searchRegex = new RegExp(escapeRegex(query.search.trim()), 'i');
      filter.$or = [{ displayName: searchRegex }, { email: searchRegex }];
    }

    if (query.district) {
      const matchingAssignments = await this.assignmentModel
        .find({ districtCodes: query.district })
        .select('adminUserId')
        .lean()
        .exec();
      const adminIds = matchingAssignments.map((a) => a.adminUserId);
      filter._id = { $in: adminIds };
    }

    const page = Math.max(1, query.page || 1);
    const pageSize = Math.min(100, Math.max(1, query.pageSize || 20));
    const skip = (page - 1) * pageSize;

    const [admins, total] = await Promise.all([
      this.userModel
        .find(filter)
        .select('-passwordHash')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(pageSize)
        .lean()
        .exec(),
      this.userModel.countDocuments(filter).exec(),
    ]);

    const adminIds = admins.map((a) => a._id);
    const assignments = await this.assignmentModel
      .find({ adminUserId: { $in: adminIds } })
      .lean()
      .exec();

    const assignmentsMap = new Map<string, AdminAssignmentDocument>();
    for (const assign of assignments) {
      assignmentsMap.set(assign.adminUserId.toString(), assign as any);
    }

    const enrichedAdmins = admins.map((admin) => {
      const assignment = assignmentsMap.get(admin._id.toString());
      return {
        ...admin,
        assignedDistricts: assignment?.districtCodes || [],
        assignedSchemes: assignment?.schemeIds || [],
      };
    });

    return {
      items: enrichedAdmins,
      pagination: {
        page,
        pageSize,
        total,
        totalPages: Math.ceil(total / pageSize),
      },
    };
  }

  /**
   * Retrieves single administrator details and effective district/scheme assignments
   */
  async getAdminById(adminId: string): Promise<Record<string, any>> {
    if (!Types.ObjectId.isValid(adminId)) {
      throw new NotFoundException(`Admin with ID '${adminId}' not found.`);
    }

    const admin = await this.userModel
      .findOne({ _id: new Types.ObjectId(adminId), role: 'admin' })
      .select('-passwordHash')
      .lean()
      .exec();

    if (!admin) {
      throw new NotFoundException(`Admin with ID '${adminId}' not found.`);
    }

    const assignment = await this.assignmentModel
      .findOne({ adminUserId: admin._id })
      .lean()
      .exec();

    return {
      ...admin,
      assignedDistricts: assignment?.districtCodes || [],
      assignedSchemes: assignment?.schemeIds || [],
    };
  }

  /**
   * Creates a new District Admin account with Argon2id password hash and writes an audit log
   */
  async createAdmin(dto: CreateAdminDto, superAdmin: AuthenticatedUser) {
    const email = dto.email.toLowerCase().trim();
    const adminCode = dto.adminCode.toUpperCase().trim();
    const displayName = dto.displayName.trim();

    const existing = await this.userModel
      .findOne({
        $or: [{ email }, { adminCode }],
      })
      .lean()
      .exec();

    if (existing) {
      throw new ConflictException(
        'An account with this email or Staff ID already exists.',
      );
    }

    const passwordHash = await argon2.hash(dto.password, { type: argon2.argon2id });
    const created = await this.userModel.create({
      role: 'admin',
      status: 'active',
      email,
      adminCode,
      displayName,
      contactDisplay: dto.contactDisplay?.trim() || null,
      passwordHash,
    });

    await this.auditService.record({
      category: 'admin_status',
      eventTypeEn: `Admin Account Created: ${adminCode}`,
      eventTypeHi: `नया एडमिन खाता बनाया गया: ${adminCode}`,
      actorUserId: superAdmin.userId,
      actorRole: superAdmin.role,
      actorLabel: superAdmin.email || 'Super Admin',
      affectedEntity: 'User',
      affectedEntityId: created._id.toString(),
      status: 'completed',
      descriptionEn: `Super Admin created administrator '${displayName}' (${adminCode}, ${email}).`,
      descriptionHi: `सुपर एडमिन ने नया व्यवस्थापक '${displayName}' (${adminCode}, ${email}) बनाया।`,
      detailsEn: `Initial status: active; Staff ID: ${adminCode}`,
      detailsHi: `प्रारंभिक स्थिति: सक्रिय; स्टाफ आईडी: ${adminCode}`,
    });

    this.logger.log(
      `[SUPER_ADMIN] Created admin ${adminCode} (${created._id.toString()}) by super_admin ${superAdmin.userId}`,
    );

    return {
      _id: created._id.toString(),
      adminCode: created.adminCode,
      displayName: created.displayName,
      email: created.email,
      contactDisplay: created.contactDisplay,
      status: created.status,
      createdAt: (created as unknown as { createdAt?: Date }).createdAt || new Date(),
      assignedDistricts: [],
      assignedSchemes: [],
    };
  }

  /**
   * Toggles administrator active/inactive status and immediately writes immutable audit log
   */
  async updateAdminStatus(
    adminId: string,
    status: 'active' | 'inactive',
    superAdmin: AuthenticatedUser,
  ) {
    if (!Types.ObjectId.isValid(adminId)) {
      throw new NotFoundException(`Admin with ID '${adminId}' not found.`);
    }

    const admin = await this.userModel.findOne({
      _id: new Types.ObjectId(adminId),
      role: 'admin',
    });

    if (!admin) {
      throw new NotFoundException(`Admin with ID '${adminId}' not found.`);
    }

    const previousStatus = admin.status;
    admin.status = status;
    await admin.save();

    await this.auditService.record({
      category: 'admin_status',
      eventTypeEn: `Admin Status Changed: ${previousStatus} -> ${status}`,
      eventTypeHi: `व्यवस्थापक स्थिति बदली: ${previousStatus} -> ${status}`,
      actorUserId: superAdmin.userId,
      actorRole: superAdmin.role,
      actorLabel: superAdmin.email || 'Super Admin',
      affectedEntity: 'User',
      affectedEntityId: admin._id.toString(),
      status: 'completed',
      descriptionEn: `Super Admin toggled administrator '${admin.email || admin.displayName}' status to '${status}'.`,
      descriptionHi: `सुपर एडमिन ने व्यवस्थापक '${admin.email || admin.displayName}' की स्थिति को '${status}' में बदल दिया।`,
      detailsEn: `Status transition: ${previousStatus} -> ${status}`,
      detailsHi: `स्थिति परिवर्तन: ${previousStatus} -> ${status}`,
    });

    this.logger.log(
      `[SUPER_ADMIN] Updated admin ${adminId} status to '${status}' by super_admin ${superAdmin.userId}`,
    );

    return {
      adminId: admin._id.toString(),
      email: admin.email,
      displayName: admin.displayName,
      status: admin.status,
    };
  }

  /**
   * Assigns District and Scheme authority with active validation & conflict overlap detection
   */
  async assignAdmin(adminId: string, dto: AssignAdminDto, superAdmin: AuthenticatedUser) {
    if (!Types.ObjectId.isValid(adminId)) {
      throw new NotFoundException(`Admin with ID '${adminId}' not found.`);
    }

    const adminObjectId = new Types.ObjectId(adminId);
    const admin = await this.userModel.findOne({ _id: adminObjectId, role: 'admin' });
    if (!admin) {
      throw new NotFoundException(`Admin with ID '${adminId}' not found.`);
    }

    if (admin.status !== 'active') {
      throw new BadRequestException(
        'Cannot assign districts or schemes to an inactive administrator. Please activate the administrator account first.',
      );
    }

    // Overlap detection: find active admins with intersecting districts & schemes
    const activeAdmins = await this.userModel
      .find({ role: 'admin', status: 'active', _id: { $ne: adminObjectId } })
      .select('_id displayName email')
      .lean()
      .exec();

    const activeAdminIds = activeAdmins.map((a) => a._id);
    const otherAssignments = await this.assignmentModel
      .find({ adminUserId: { $in: activeAdminIds } })
      .lean()
      .exec();

    const adminMap = new Map(activeAdmins.map((a) => [a._id.toString(), a]));
    const conflicts: any[] = [];

    for (const otherAssign of otherAssignments) {
      const overlappingDistricts = otherAssign.districtCodes.filter((d) =>
        dto.districtCodes.includes(d),
      );
      const overlappingSchemes = otherAssign.schemeIds.filter((s) =>
        dto.schemeIds.includes(s),
      );

      if (overlappingDistricts.length > 0 && overlappingSchemes.length > 0) {
        const otherAdminUser = adminMap.get(otherAssign.adminUserId.toString());
        conflicts.push({
          conflictingAdminId: otherAssign.adminUserId.toString(),
          adminName: otherAdminUser?.displayName || otherAdminUser?.email || 'Admin',
          overlappingDistricts,
          overlappingSchemes,
        });
      }
    }

    if (conflicts.length > 0 && !dto.confirmOverlap) {
      throw new ConflictException({
        statusCode: 409,
        error: 'Conflict',
        code: 'CONFLICT_REQUIRES_CONFIRMATION',
        message:
          'One or more assigned districts and schemes overlap with existing active administrators. Explicit confirmOverlap flag is required to proceed.',
        conflicts,
      });
    }

    const assignment = await this.assignmentModel.findOneAndUpdate(
      { adminUserId: adminObjectId },
      {
        districtCodes: dto.districtCodes,
        schemeIds: dto.schemeIds,
        updatedBySuperAdminId: new Types.ObjectId(superAdmin.userId),
      },
      { upsert: true, new: true },
    );

    await this.auditService.record({
      category: 'assignment',
      eventTypeEn: 'Administrator District/Scheme Assigned',
      eventTypeHi: 'व्यवस्थापक जिला/योजना प्राधिकार सौंपा गया',
      actorUserId: superAdmin.userId,
      actorRole: superAdmin.role,
      actorLabel: superAdmin.email || 'Super Admin',
      affectedEntity: 'AdminAssignment',
      affectedEntityId: assignment._id.toString(),
      status: conflicts.length > 0 ? 'conflict_confirmed' : 'completed',
      descriptionEn: `Assigned ${dto.districtCodes.length} district(s) and ${dto.schemeIds.length} scheme(s) to admin '${admin.email || admin.displayName}'.`,
      descriptionHi: `व्यवस्थापक '${admin.email || admin.displayName}' को ${dto.districtCodes.length} जिला और ${dto.schemeIds.length} योजना सौंपी गई।`,
      detailsEn: `Districts: [${dto.districtCodes.join(', ')}], Schemes: [${dto.schemeIds.join(', ')}]${conflicts.length > 0 ? ' (Overlap confirmed)' : ''}`,
      detailsHi: `जिले: [${dto.districtCodes.join(', ')}], योजनाएँ: [${dto.schemeIds.join(', ')}]`,
    });

    return assignment;
  }

  /**
   * Queries immutable audit logs with multi-parameter filtering
   */
  async queryAuditLogs(query: QueryAuditLogsDto) {
    return this.auditService.queryLogs(query);
  }

  /**
   * Retrieves singleton platform settings (creates defaults if not yet initialized)
   */
  async getPlatformSettings() {
    let settings = await this.settingsModel.findOne({ key: 'default' });
    if (!settings) {
      settings = await this.settingsModel.create({
        key: 'default',
        platformDisplayName: 'Swasth Bharat Yojna',
        platformTagline: 'Independent Public Health Assistance Platform',
        defaultLanguage: 'en',
        supportedLanguages: ['en', 'hi'],
        sessionTimeoutMinutesInfo: 15,
        supportContactEmail: 'support.sbyhealthservices@gmail.com',
        supportContactPhone: '+91 1800 123 4567',
      });
    }
    return settings;
  }

  /**
   * Updates platform display and operational settings while rejecting illegal authority claims
   */
  async updatePlatformSettings(
    dto: UpdatePlatformSettingsDto,
    superAdmin: AuthenticatedUser,
  ) {
    // Swasth Bharat Yojna Non-Negotiable Rule 1: Never represent government/insurer authority
    const forbiddenClaims =
      /\b(official government|ministry of health|government portal|ayushman card issuer|official insurer|cashless guarantee|guaranteed cashless|claim settled)\b/i;

    if (
      (dto.platformDisplayName && forbiddenClaims.test(dto.platformDisplayName)) ||
      (dto.platformTagline && forbiddenClaims.test(dto.platformTagline))
    ) {
      throw new BadRequestException(
        'Platform display settings cannot claim government authority, card issuance authority, or guaranteed cashless settlement.',
      );
    }

    const settings = await this.settingsModel.findOneAndUpdate(
      { key: 'default' },
      {
        ...dto,
        updatedBySuperAdminId: new Types.ObjectId(superAdmin.userId),
      },
      { upsert: true, new: true },
    );

    await this.auditService.record({
      category: 'settings',
      eventTypeEn: 'Platform Settings Updated',
      eventTypeHi: 'प्लेटफ़ॉर्म सेटिंग्स अपडेट की गईं',
      actorUserId: superAdmin.userId,
      actorRole: superAdmin.role,
      actorLabel: superAdmin.email || 'Super Admin',
      affectedEntity: 'PlatformSettings',
      affectedEntityId: settings._id.toString(),
      status: 'completed',
      descriptionEn: 'Platform configuration settings updated by Super Admin.',
      descriptionHi: 'सुपर एडमिन द्वारा प्लेटफ़ॉर्म कॉन्फ़िगरेशन सेटिंग्स अपडेट की गईं।',
    });

    return settings;
  }

  /**
   * Retrieves Super Admin's own profile
   */
  async getProfile(userId: string) {
    const user = await this.userModel
      .findById(new Types.ObjectId(userId))
      .select('-passwordHash')
      .lean()
      .exec();

    if (!user) {
      throw new NotFoundException('Super Admin profile not found.');
    }

    return user;
  }

  /**
   * Updates safe Super Admin profile fields
   */
  async updateProfile(
    userId: string,
    dto: UpdateSuperAdminProfileDto,
    superAdmin: AuthenticatedUser,
  ) {
    const user = await this.userModel.findById(new Types.ObjectId(userId));
    if (!user) {
      throw new NotFoundException('Super Admin profile not found.');
    }

    if (dto.displayName) {
      user.displayName = dto.displayName.trim();
    }
    if (dto.contactDisplay !== undefined) {
      user.contactDisplay = dto.contactDisplay.trim();
    }
    await user.save();

    await this.auditService.record({
      category: 'profile',
      eventTypeEn: 'Super Admin Profile Updated',
      eventTypeHi: 'सुपर एडमिन प्रोफ़ाइल अपडेट की गई',
      actorUserId: superAdmin.userId,
      actorRole: superAdmin.role,
      actorLabel: superAdmin.email || 'Super Admin',
      affectedEntity: 'User',
      affectedEntityId: user._id.toString(),
      status: 'completed',
      descriptionEn: `Super Admin updated profile displayName to '${user.displayName}'.`,
      descriptionHi: `सुपर एडमिन ने प्रोफ़ाइल का नाम बदलकर '${user.displayName}' कर दिया।`,
    });

    return {
      userId: user._id.toString(),
      displayName: user.displayName,
      contactDisplay: user.contactDisplay || undefined,
      email: user.email,
      role: user.role,
    };
  }

  /**
   * Lists owner-approved schemes available for admin assignment.
   */
  async listSchemes() {
    if (!this.schemeModel) {
      return [];
    }

    const items = await this.schemeModel
      .find({ approvalStatus: 'owner_approved' })
      .sort({ createdAt: -1 })
      .select('slug code name category categoryLabel indicativeBenefitCapInr summary')
      .lean()
      .exec();

    return items.map((item) => ({
      schemeId: item.code,
      slug: item.slug,
      schemeName: item.name,
      category: item.category,
      categoryLabel: item.categoryLabel,
      indicativeBenefitCapInr: item.indicativeBenefitCapInr,
      summary: item.summary,
    }));
  }

  /**
   * Creates a new owner-approved scheme so Super Admin can assign it to District Admins.
   */
  async createScheme(
    dto: CreateSuperAdminSchemeDto,
    superAdmin: AuthenticatedUser,
  ) {
    if (!this.schemeModel) {
      throw new BadRequestException('Scheme catalog model unavailable.');
    }

    const code = dto.code.trim().toUpperCase();
    const name = dto.name.trim();
    const slug = code.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || `scheme-${Date.now()}`;

    const existing = await this.schemeModel
      .findOne({ $or: [{ code }, { slug }] })
      .select('_id')
      .lean()
      .exec();

    if (existing) {
      throw new ConflictException(`Scheme with code "${code}" already exists.`);
    }

    const categoryLabels: Record<HealthSchemeCategory, string> = {
      preventive_care: 'Preventive Care',
      maternal_child: 'Maternal & Child Care',
      senior_support: 'Senior Support',
      chronic_care: 'Chronic Care',
      rural_access: 'Rural & Household Access',
    };

    const created = await this.schemeModel.create({
      slug,
      code,
      name,
      category: dto.category,
      categoryLabel: categoryLabels[dto.category],
      approvalStatus: 'owner_approved',
      ownerApprovedAt: new Date(),
      coverageScope: 'Household healthcare assistance coverage',
      targetBeneficiaries: 'Verified Indian citizen households',
      regionScope: 'Pan-India (District Admin Scoped)',
      indicativeBenefitCapInr: dto.indicativeBenefitCapInr ?? 500000,
      assistanceType: 'Health Assistance Scheme',
      summary: dto.summary?.trim() || `${name} — owner-approved health assistance scheme.`,
      isDemoData: false,
    });

    await this.auditService.record({
      category: 'settings',
      eventTypeEn: 'Health Scheme Added',
      eventTypeHi: 'नई स्वास्थ्य योजना जोड़ी गई',
      actorUserId: superAdmin.userId,
      actorRole: superAdmin.role,
      actorLabel: superAdmin.email || 'Super Admin',
      affectedEntity: 'HealthScheme',
      affectedEntityId: created._id.toString(),
      status: 'completed',
      descriptionEn: `Super Admin created owner-approved scheme "${created.code} — ${created.name}".`,
      descriptionHi: `सुपर एडमिन ने नई अनुमोदित योजना "${created.code} — ${created.name}" जोड़ी।`,
    });

    return {
      schemeId: created.code,
      slug: created.slug,
      schemeName: created.name,
      category: created.category,
      categoryLabel: created.categoryLabel,
      indicativeBenefitCapInr: created.indicativeBenefitCapInr,
      summary: created.summary,
    };
  }
}
