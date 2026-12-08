import {
  Injectable,
  Inject,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
  Optional,
} from '@nestjs/common';
import { InjectConnection, InjectModel } from '@nestjs/mongoose';
import * as crypto from 'crypto';
import { Connection, Model, Types } from 'mongoose';
import {
  CitizenProfile,
  CitizenProfileDocument,
} from './schemas/citizen-profile.schema';
import {
  FamilyMember,
  FamilyMemberDocument,
} from './schemas/family-member.schema';
import {
  CitizenDocument,
  CitizenDocumentDocument,
} from './schemas/citizen-document.schema';
import { Hospital, HospitalDocument } from '@/modules/hospitals/schemas/hospital.schema';
import { User, UserDocument } from '@/modules/auth/schemas/user.schema';
import {
  ConsentLog,
  ConsentLogDocument,
  ConsentType,
} from '@/modules/auth/schemas/consent-log.schema';
import {
  DOCUMENT_STORAGE_PORT,
  DocumentStoragePort,
} from '@/infrastructure/integrations/ports/document-storage.port';
import { UpdateCitizenProfileDto } from './dto/update-profile.dto';
import {
  CreateFamilyMemberDto,
  UpdateFamilyMemberDto,
} from './dto/family-member.dto';
import { UploadDocumentMetadataDto } from './dto/upload-document.dto';
import { resolveStorageDownloadPayload } from '@/infrastructure/storage/document-stream.util';

@Injectable()
export class CitizensService {
  constructor(
    @InjectModel(CitizenProfile.name)
    private readonly profileModel: Model<CitizenProfileDocument>,
    @InjectModel(FamilyMember.name)
    private readonly familyModel: Model<FamilyMemberDocument>,
    @InjectModel(CitizenDocument.name)
    private readonly documentModel: Model<CitizenDocumentDocument>,
    @InjectModel(Hospital.name)
    private readonly hospitalModel: Model<HospitalDocument>,
    @InjectModel(User.name)
    private readonly userModel: Model<UserDocument>,
    @Inject(DOCUMENT_STORAGE_PORT)
    private readonly storageAdapter: DocumentStoragePort,
    @Optional()
    @InjectModel(ConsentLog.name)
    private readonly consentLogModel?: Model<ConsentLogDocument>,
    @Optional()
    @InjectConnection()
    private readonly connection?: Connection,
  ) {}

  private normalizeIndianMobile(mobileNumber?: string | null): string | undefined {
    if (!mobileNumber) return undefined;
    const digits = String(mobileNumber).replace(/\D/g, '');
    const match = digits.match(/^(?:91)?([6-9]\d{9})$/);
    return match ? match[1] : undefined;
  }

  /**
   * Calculates 7-field readiness score required for ₹50 Member Profile Verification
   */
  evaluateReadiness(profile: CitizenProfile, mobileNumber?: string) {
    const normalizedMobile = this.normalizeIndianMobile(mobileNumber);
    const checks = {
      fullName: Boolean(profile.fullName && profile.fullName.trim().length >= 2),
      mobileNumber: Boolean(normalizedMobile),
      dateOfBirth: Boolean(profile.dateOfBirth && /^\d{4}-\d{2}-\d{2}$/.test(profile.dateOfBirth)),
      gender: Boolean(profile.gender && String(profile.gender).trim().length > 0),
      state: Boolean(profile.stateLabel || profile.stateCode),
      district: Boolean(profile.districtLabel || profile.districtCode),
      fullAddress: Boolean(profile.fullAddress && profile.fullAddress.trim().length >= 10),
    };

    const missingFields = Object.entries(checks)
      .filter(([, ok]) => !ok)
      .map(([field]) => field);

    const completedCount = Object.values(checks).filter(Boolean).length;
    const isReady = completedCount === 7;

    return {
      completedCount,
      totalCount: 7,
      totalRequired: 7,
      isReady,
      missingFields,
      checks,
    };
  }

  /**
   * Gets or initializes Citizen profile with readiness score
   */
  async getProfile(userId: string) {
    const userObjectId = new Types.ObjectId(userId);
    const [existingProfile, user] = await Promise.all([
      this.profileModel.findOne({ userId: userObjectId }),
      this.userModel.findById(userObjectId),
    ]);
    const normalizedMobile =
      this.normalizeIndianMobile(user?.mobileNumber) || user?.mobileNumber || undefined;

    const profile =
      existingProfile ??
      (await this.profileModel.create({
        userId: userObjectId,
        fullName: user?.displayName || 'Citizen Name',
        mobileNumber: normalizedMobile,
        preferredHospitalIds: [],
      }));

    const readiness = this.evaluateReadiness(profile, normalizedMobile);

    return {
      profile: {
        id: profile._id.toString(),
        userId: profile.userId.toString(),
        fullName: profile.fullName,
        mobileNumber: normalizedMobile,
        email: profile.email || user?.email || undefined,
        dateOfBirth: profile.dateOfBirth,
        gender: profile.gender,
        stateCode: profile.stateCode,
        stateLabel: profile.stateLabel,
        districtCode: profile.districtCode,
        districtLabel: profile.districtLabel,
        fullAddress: profile.fullAddress,
        preferredHospitalIds: profile.preferredHospitalIds,
        nomineeName: profile.nomineeName ?? null,
        nomineeRelationship: profile.nomineeRelationship ?? null,
        nomineeContact: profile.nomineeContact ?? null,
        nomineeUpdatedAt: profile.nomineeUpdatedAt ?? null,
        lastLoginAt: user?.lastLoginAt ?? null,
        updatedAt: profile.updatedAt,
      },
      readiness,
    };
  }

  /**
   * Updates citizen profile
   */
  async updateProfile(userId: string, dto: UpdateCitizenProfileDto) {
    const userObjectId = new Types.ObjectId(userId);

    const profileUpdate: Record<string, unknown> = {};
    if (dto.fullName !== undefined) profileUpdate.fullName = dto.fullName.trim();
    if (dto.email !== undefined) profileUpdate.email = dto.email.trim().toLowerCase();
    if (dto.dateOfBirth !== undefined) profileUpdate.dateOfBirth = dto.dateOfBirth;
    if (dto.gender !== undefined) profileUpdate.gender = dto.gender;
    if (dto.stateCode !== undefined) profileUpdate.stateCode = dto.stateCode;
    if (dto.stateLabel !== undefined) profileUpdate.stateLabel = dto.stateLabel;
    if (dto.districtCode !== undefined) profileUpdate.districtCode = dto.districtCode;
    if (dto.districtLabel !== undefined) profileUpdate.districtLabel = dto.districtLabel;
    if (dto.fullAddress !== undefined) profileUpdate.fullAddress = dto.fullAddress.trim();

    const profileUpdateQuery: Record<string, unknown> = { $set: profileUpdate };
    if (!profileUpdate.fullName) {
      profileUpdateQuery.$setOnInsert = { fullName: 'Citizen Name' };
    }

    const updated = await this.profileModel.findOneAndUpdate(
      { userId: userObjectId },
      profileUpdateQuery,
      { new: true, upsert: true },
    );

    const user = await this.userModel.findById(userObjectId);
    const normalizedMobile = this.normalizeIndianMobile(user?.mobileNumber);

    if (typeof this.userModel.findByIdAndUpdate === 'function') {
      const userUpdates: Record<string, unknown> = {};
      if (dto.fullName?.trim()) {
        userUpdates.displayName = dto.fullName.trim();
      }
      if (Object.keys(userUpdates).length > 0) {
        await this.userModel.findByIdAndUpdate(userObjectId, { $set: userUpdates });
      }
    }

    const readiness = this.evaluateReadiness(updated, normalizedMobile);

    return {
      profile: {
        id: updated._id?.toString(),
        userId: updated.userId?.toString?.() ?? userId,
        fullName: updated.fullName,
        mobileNumber: normalizedMobile,
        email: updated.email || user?.email || undefined,
        dateOfBirth: updated.dateOfBirth,
        gender: updated.gender,
        stateCode: updated.stateCode,
        stateLabel: updated.stateLabel,
        districtCode: updated.districtCode,
        districtLabel: updated.districtLabel,
        fullAddress: updated.fullAddress,
        preferredHospitalIds: updated.preferredHospitalIds,
        updatedAt: updated.updatedAt,
      },
      readiness,
    };
  }

  /**
   * Gets all active family members for the citizen
   */
  async getFamilyMembers(userId: string) {
    const members = await this.familyModel
      .find({
        citizenUserId: new Types.ObjectId(userId),
        deletedAt: null,
      })
      .sort({ createdAt: 1 })
      .lean();

    return members.map((m) => ({
      id: m._id.toString(),
      fullName: m.fullName,
      relationship: m.relationship,
      dateOfBirth: m.dateOfBirth,
      gender: m.gender,
      mobileNumber: m.mobileNumber || undefined,
      email: m.email || undefined,
      createdAt: m.createdAt,
    }));
  }

  /**
   * Adds a new family member (strictly spouse, child, parent, sibling)
   */
  async addFamilyMember(userId: string, dto: CreateFamilyMemberDto) {
    const created = await this.familyModel.create({
      fullName: dto.fullName.trim(),
      relationship: dto.relationship,
      dateOfBirth: dto.dateOfBirth,
      gender: dto.gender,
      mobileNumber: dto.mobileNumber?.trim() || null,
      email: dto.email?.trim().toLowerCase() || null,
      citizenUserId: new Types.ObjectId(userId),
    });

    return {
      id: created._id.toString(),
      fullName: created.fullName,
      relationship: created.relationship,
      dateOfBirth: created.dateOfBirth,
      gender: created.gender,
      mobileNumber: created.mobileNumber || undefined,
      email: created.email || undefined,
      createdAt: created.createdAt,
    };
  }

  /**
   * Resolves a family member with strict owner isolation
   */
  async getFamilyMemberById(userId: string, memberId: string) {
    if (!Types.ObjectId.isValid(memberId)) {
      throw new NotFoundException('Invalid family member identifier');
    }

    const member = await this.familyModel.findById(memberId);
    if (!member || member.deletedAt !== null) {
      throw new NotFoundException('Family member not found');
    }

    if (member.citizenUserId.toString() !== userId) {
      throw new ForbiddenException('Access denied: You do not own this family member record');
    }

    return {
      id: member._id.toString(),
      fullName: member.fullName,
      relationship: member.relationship,
      dateOfBirth: member.dateOfBirth,
      gender: member.gender,
      mobileNumber: member.mobileNumber || undefined,
      email: member.email || undefined,
      createdAt: member.createdAt,
    };
  }

  /**
   * Updates family member with strict owner isolation
   */
  async updateFamilyMember(userId: string, memberId: string, dto: UpdateFamilyMemberDto) {
    await this.getFamilyMemberById(userId, memberId); // Verifies ownership

    const updated = await this.familyModel.findByIdAndUpdate(
      memberId,
      {
        $set: {
          fullName: dto.fullName.trim(),
          relationship: dto.relationship,
          dateOfBirth: dto.dateOfBirth,
          gender: dto.gender,
          mobileNumber: dto.mobileNumber?.trim() || null,
          email: dto.email?.trim().toLowerCase() || null,
        },
      },
      { new: true },
    );

    if (!updated) {
      throw new NotFoundException('Family member not found');
    }

    return {
      id: updated._id.toString(),
      fullName: updated.fullName,
      relationship: updated.relationship,
      dateOfBirth: updated.dateOfBirth,
      gender: updated.gender,
      mobileNumber: updated.mobileNumber || undefined,
      email: updated.email || undefined,
      createdAt: updated.createdAt,
    };
  }

  /**
   * Soft-deletes a family member
   */
  async removeFamilyMember(userId: string, memberId: string) {
    await this.getFamilyMemberById(userId, memberId); // Verifies ownership

    await this.familyModel.findByIdAndUpdate(memberId, {
      deletedAt: new Date(),
    });

    return { success: true, message: 'Family member removed successfully' };
  }

  /**
   * Gets citizen documents
   */
  async getDocuments(userId: string) {
    const docs = await this.documentModel
      .find({
        citizenUserId: new Types.ObjectId(userId),
        deletedAt: null,
      })
      .select('-__v -storageKey')
      .sort({ createdAt: -1 })
      .lean();

    return docs.map((d) => ({
      id: d._id.toString(),
      name: d.name,
      category: d.category,
      associatedPersonType: d.associatedPersonType,
      associatedPersonId: d.associatedPersonId?.toString() || null,
      fileName: d.fileName,
      mimeType: d.mimeType,
      fileSizeBytes: d.fileSizeBytes,
      status: d.status,
      sha256: d.sha256,
      createdAt: d.createdAt,
    }));
  }

  /**
   * Uploads and records a citizen document
   */
  async uploadDocument(
    userId: string,
    file: { buffer: Buffer; originalname: string; mimetype: string; size: number },
    dto: UploadDocumentMetadataDto,
  ) {
    if (!file || !file.buffer) {
      throw new BadRequestException('File is required for upload');
    }

    if (!['application/pdf', 'image/jpeg', 'image/png'].includes(file.mimetype)) {
      throw new BadRequestException(
        'Invalid file type. Only PDF, JPG, and PNG files under 2 MB are supported.',
      );
    }

    // If associated with family member, verify ownership
    let assocPersonId: Types.ObjectId | null = null;
    if (dto.associatedPersonType === 'family_member') {
      if (!dto.associatedPersonId) {
        throw new BadRequestException(
          'associatedPersonId is required when associatedPersonType is family_member',
        );
      }
      await this.getFamilyMemberById(userId, dto.associatedPersonId);
      assocPersonId = new Types.ObjectId(dto.associatedPersonId);
    }

    // Save to private storage with magic-byte verification
    const stored = await this.storageAdapter.upload({
      fileBuffer: file.buffer,
      originalFileName: file.originalname,
      mimeType: file.mimetype as any,
      fileSizeBytes: file.size,
      userId,
    });

    const doc = await this.documentModel.create({
      citizenUserId: new Types.ObjectId(userId),
      associatedPersonType: dto.associatedPersonType,
      associatedPersonId: assocPersonId,
      name: dto.name,
      category: dto.category,
      description: dto.description || '',
      fileName: file.originalname,
      mimeType: file.mimetype,
      fileSizeBytes: file.size,
      storageKey: stored.storageKey,
      sha256: stored.sha256,
      status: 'uploaded',
    });

    return {
      id: doc._id.toString(),
      name: doc.name,
      category: doc.category,
      associatedPersonType: doc.associatedPersonType,
      associatedPersonId: doc.associatedPersonId?.toString() || null,
      fileName: doc.fileName,
      mimeType: doc.mimeType,
      fileSizeBytes: doc.fileSizeBytes,
      status: doc.status,
      sha256: doc.sha256,
      createdAt: doc.createdAt,
    };
  }

  /**
   * Resolves document with strict owner isolation
   */
  async getDocumentById(userId: string, docId: string) {
    if (!Types.ObjectId.isValid(docId)) {
      throw new NotFoundException('Invalid document identifier');
    }

    const doc = await this.documentModel.findById(docId).select('+storageKey');
    if (!doc || doc.deletedAt !== null) {
      throw new NotFoundException('Document not found');
    }

    if (doc.citizenUserId.toString() !== userId) {
      throw new ForbiddenException('Access denied: You do not own this document');
    }

    return doc;
  }

  /**
   * Soft-deletes a document
   */
  async removeDocument(userId: string, docId: string) {
    const doc = await this.getDocumentById(userId, docId);

    await this.documentModel.findByIdAndUpdate(doc._id, {
      deletedAt: new Date(),
    });

    return { success: true, message: 'Document deleted successfully' };
  }

  /**
   * Retrieves either a readable stream (GridFS) or local file path for secure authenticated streaming.
   */
  async getDocumentDownloadPayload(userId: string, docId: string) {
    const doc = await this.getDocumentById(userId, docId);
    return resolveStorageDownloadPayload(
      this.storageAdapter,
      doc.storageKey,
      doc.fileName,
      doc.mimeType,
    );
  }

  /**
   * Retrieves local file path for secure authenticated streaming
   */
  async getLocalFilePath(userId: string, docId: string) {
    const payload = await this.getDocumentDownloadPayload(userId, docId);
    if (!payload.filePath) {
      throw new BadRequestException('Direct filesystem path not available for stream-backed storage');
    }
    return {
      filePath: payload.filePath,
      fileName: payload.fileName,
      mimeType: payload.mimeType,
    };
  }

  /**
   * Preferred Hospitals Management
   */
  async getPreferredHospitals(userId: string) {
    const { profile } = await this.getProfile(userId);
    const slugs = profile.preferredHospitalIds || [];

    if (slugs.length === 0) {
      return [];
    }

    const hospitals = await this.hospitalModel
      .find({
        slug: { $in: slugs },
        verificationStatus: 'verified',
        recordKind: 'real_verified',
      })
      .select('slug name address state district pinCode phone')
      .lean();

    return hospitals.map((h) => ({
      id: h.slug,
      name: h.name,
      address: h.address,
      state: h.state,
      district: h.district,
      pinCode: h.pinCode,
      phone: h.phone || undefined,
    }));
  }

  async addPreferredHospital(userId: string, hospitalSlug: string) {
    // Verify hospital is genuine verified record
    const hospital = await this.hospitalModel.findOne({
      slug: hospitalSlug,
      verificationStatus: 'verified',
      recordKind: 'real_verified',
    });

    if (!hospital) {
      throw new NotFoundException('Hospital not found or not verified as a genuine facility');
    }

    await this.profileModel.findOneAndUpdate(
      { userId: new Types.ObjectId(userId) },
      {
        $addToSet: { preferredHospitalIds: hospitalSlug },
        $setOnInsert: { fullName: 'Citizen Name' },
      },
      { upsert: true },
    );

    return { success: true, message: `Added '${hospital.name}' to preferred hospitals` };
  }

  async removePreferredHospital(userId: string, hospitalSlug: string) {
    await this.profileModel.findOneAndUpdate(
      { userId: new Types.ObjectId(userId) },
      { $pull: { preferredHospitalIds: hospitalSlug } },
    );

    return { success: true, message: 'Removed hospital from preferences' };
  }

  /**
   * Lists the authenticated citizen's recorded consents (DPDP compliance).
   */
  async getConsents(userId: string) {
    if (!this.consentLogModel || !Types.ObjectId.isValid(userId)) {
      return [];
    }
    const logs = await this.consentLogModel
      .find({ userId: new Types.ObjectId(userId) })
      .sort({ consentType: 1 })
      .lean()
      .exec();

    return logs.map((log) => ({
      consentType: log.consentType,
      granted: Boolean(log.granted),
      policyVersion: log.policyVersion,
      grantedAt: log.grantedAt,
      withdrawnAt: log.withdrawnAt ?? null,
    }));
  }

  /**
   * Allows a citizen to withdraw (or update) consent as easily as granting it.
   */
  async updateConsent(userId: string, consentType: ConsentType, granted: boolean) {
    if (!this.consentLogModel || !Types.ObjectId.isValid(userId)) {
      throw new BadRequestException('Consent log is unavailable.');
    }

    const now = new Date();
    const updated = await this.consentLogModel
      .findOneAndUpdate(
        { userId: new Types.ObjectId(userId), consentType },
        {
          $set: {
            granted,
            withdrawnAt: granted ? null : now,
            ...(granted ? { grantedAt: now } : {}),
          },
          $setOnInsert: {
            policyVersion: '2026-12-08',
            ...(granted ? {} : { grantedAt: now }),
          },
        },
        { upsert: true, new: true },
      )
      .lean()
      .exec();

    return {
      consentType: updated.consentType,
      granted: Boolean(updated.granted),
      policyVersion: updated.policyVersion,
      grantedAt: updated.grantedAt,
      withdrawnAt: updated.withdrawnAt ?? null,
    };
  }

  /**
   * Exports all personal data held for the authenticated citizen (DPDP / Layer 10d compliance).
   */
  async exportPersonalData(userId: string) {
    if (!Types.ObjectId.isValid(userId)) {
      throw new BadRequestException('Invalid citizen user ID.');
    }
    const userObjectId = new Types.ObjectId(userId);

    const [user, profile, familyMembers, documents, consents, verification, applications] =
      await Promise.all([
        this.userModel
          .findById(userObjectId)
          .select('-passwordHash -__v')
          .lean()
          .exec(),
        this.profileModel.findOne({ userId: userObjectId }).select('-__v').lean().exec(),
        this.familyModel
          .find({ citizenUserId: userObjectId, deletedAt: null })
          .select('-__v')
          .lean()
          .exec(),
        this.documentModel
          .find({ citizenUserId: userObjectId, deletedAt: null })
          .select('-storageKey -__v')
          .lean()
          .exec(),
        this.consentLogModel
          ? this.consentLogModel.find({ userId: userObjectId }).select('-__v').lean().exec()
          : Promise.resolve([]),
        this.connection?.db
          ? this.connection.db
              .collection('member_verifications')
              .findOne({ citizenUserId: userObjectId })
          : Promise.resolve(null),
        this.connection?.db
          ? this.connection.db
              .collection('applications')
              .find({ citizenUserId: userObjectId })
              .toArray()
          : Promise.resolve([]),
      ]);

    return {
      exportedAt: new Date().toISOString(),
      platform: 'Swasth Bharat Yojna (swasthbharatyojna.com)',
      processorsAndSharing: [
        {
          processor: 'MongoDB Atlas',
          purpose: 'Primary database storage for profiles, family roster, applications, and consent logs',
          dataShared: 'Profile fields, family member metadata, application records, consent timestamps',
          encryptedInTransit: true,
        },
        {
          processor: 'Supabase Storage (S3, ap-southeast-1)',
          purpose: 'Private encrypted object storage for citizen verification documents',
          dataShared: 'Uploaded identity and address proof files (PDF, JPEG, PNG)',
          encryptedInTransit: true,
        },
        {
          processor: 'MSG91',
          purpose: 'SMS OTP delivery for citizen authentication and account deletion verification',
          dataShared: '10-digit Indian mobile number',
          encryptedInTransit: true,
        },
        {
          processor: 'Razorpay',
          purpose: 'Processing the ₹50 per-member profile verification fee and payment receipts',
          dataShared: 'Email address, mobile number, and verification fee amount',
          encryptedInTransit: true,
        },
      ],
      account: user,
      profile,
      familyMembers,
      documents,
      consents,
      verification,
      applications,
    };
  }

  /**
   * Updates the citizen's Data Rights Nominee (DPDP Act Section 14 & Rule 14(4)).
   */
  async updateNominee(
    userId: string,
    input: {
      nomineeName: string;
      nomineeRelationship: string;
      nomineeContact: string;
    },
  ) {
    if (!Types.ObjectId.isValid(userId)) {
      throw new BadRequestException('Invalid citizen user ID.');
    }
    const nomineeName = input.nomineeName?.trim();
    const nomineeRelationship = input.nomineeRelationship?.trim();
    const nomineeContact = input.nomineeContact?.trim();
    if (!nomineeName || nomineeName.length < 2) {
      throw new BadRequestException('Nominee full name must be at least 2 characters.');
    }
    if (!nomineeRelationship) {
      throw new BadRequestException('Nominee relationship is required.');
    }
    if (!nomineeContact || nomineeContact.length < 5) {
      throw new BadRequestException('Nominee mobile or email contact is required.');
    }

    const now = new Date();
    const updated = await this.profileModel
      .findOneAndUpdate(
        { userId: new Types.ObjectId(userId) },
        {
          $set: {
            nomineeName,
            nomineeRelationship,
            nomineeContact,
            nomineeUpdatedAt: now,
          },
          $setOnInsert: { fullName: 'Citizen Name', preferredHospitalIds: [] },
        },
        { upsert: true, new: true },
      )
      .lean()
      .exec();

    return {
      nomineeName: updated.nomineeName ?? null,
      nomineeRelationship: updated.nomineeRelationship ?? null,
      nomineeContact: updated.nomineeContact ?? null,
      nomineeUpdatedAt: updated.nomineeUpdatedAt ?? null,
    };
  }

  /**
   * Submits a DPDP data privacy / correction / grievance ticket (Section 13 & Rule 9/14(3)).
   */
  async createGrievance(
    userId: string,
    input: { category: string; subject: string; description: string },
  ) {
    if (!Types.ObjectId.isValid(userId)) {
      throw new BadRequestException('Invalid citizen user ID.');
    }
    const subject = input.subject?.trim();
    const description = input.description?.trim();
    const category = input.category?.trim() || 'data_privacy';
    if (!subject || subject.length < 4) {
      throw new BadRequestException('Grievance subject must be at least 4 characters.');
    }
    if (!description || description.length < 10) {
      throw new BadRequestException('Grievance description must be at least 10 characters.');
    }

    const now = new Date();
    const slaDeadlineAt = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
    const ticketNumber = `GRV-${Date.now().toString().slice(-6)}-${crypto
      .randomBytes(2)
      .toString('hex')
      .toUpperCase()}`;

    const record = {
      ticketNumber,
      citizenUserId: new Types.ObjectId(userId),
      category,
      subject,
      description,
      status: 'open',
      publishedSlaDays: 7,
      slaDeadlineAt,
      createdAt: now,
      updatedAt: now,
    };

    if (this.connection?.db) {
      await this.connection.db.collection('data_grievances').insertOne(record);
    }

    return {
      ticketNumber,
      category,
      subject,
      status: 'open',
      publishedSlaDays: 7,
      slaDeadlineAt,
      createdAt: now,
    };
  }

  /**
   * Lists the authenticated citizen's submitted DPDP data grievances.
   */
  async listGrievances(userId: string) {
    if (!this.connection?.db || !Types.ObjectId.isValid(userId)) {
      return [];
    }
    const items = await this.connection.db
      .collection('data_grievances')
      .find({ citizenUserId: new Types.ObjectId(userId) })
      .sort({ createdAt: -1 })
      .limit(20)
      .toArray();

    return items.map((item) => ({
      ticketNumber: String(item.ticketNumber),
      category: String(item.category),
      subject: String(item.subject),
      status: String(item.status),
      publishedSlaDays: Number(item.publishedSlaDays || 7),
      slaDeadlineAt: item.slaDeadlineAt,
      createdAt: item.createdAt,
    }));
  }

  /**
   * Permanently deletes the citizen account and all associated personal data & stored documents.
   */
  async deleteAccount(userId: string) {
    if (!Types.ObjectId.isValid(userId)) {
      throw new BadRequestException('Invalid citizen user ID.');
    }
    const userObjectId = new Types.ObjectId(userId);

    // 1. Delete uploaded binary files from S3 / GridFS
    const docs = await this.documentModel
      .find({ citizenUserId: userObjectId })
      .lean()
      .exec();
    await Promise.allSettled(
      docs.map((doc) =>
        doc.storageKey ? this.storageAdapter.delete(doc.storageKey) : Promise.resolve(false),
      ),
    );

    // 2. Delete citizen-owned records across collections
    await Promise.all([
      this.documentModel.deleteMany({ citizenUserId: userObjectId }),
      this.familyModel.deleteMany({ citizenUserId: userObjectId }),
      this.profileModel.deleteMany({ userId: userObjectId }),
      this.consentLogModel?.deleteMany({ userId: userObjectId }),
    ]);

    if (this.connection?.db) {
      const now = new Date();
      const retainUntil = new Date(now.getTime() + 365 * 24 * 60 * 60 * 1000);
      const userIdHash = crypto.createHash('sha256').update(userId).digest('hex');

      await Promise.all([
        this.connection.db.collection('member_verifications').deleteMany({ citizenUserId: userObjectId }),
        this.connection.db.collection('payment_orders').deleteMany({ citizenUserId: userObjectId }),
        this.connection.db.collection('applications').deleteMany({ citizenUserId: userObjectId }),
        this.connection.db.collection('sessions').deleteMany({ userId: userObjectId }),
        this.connection.db.collection('data_grievances').deleteMany({ citizenUserId: userObjectId }),
        this.connection.db.collection('retention_logs').insertOne({
          userIdHash,
          erasedAt: now,
          retainUntil,
          legalBasis: 'DPDP Rule 6(1)(e) & Rule 8(3) 1-year anonymized security/audit retention',
          erasedCollections: [
            'users',
            'citizen_profiles',
            'family_members',
            'citizen_documents',
            'consent_logs',
            'member_verifications',
            'applications',
            'sessions',
            'data_grievances',
          ],
        }),
      ]);
    }

    // 3. Delete User record
    await this.userModel.deleteOne({ _id: userObjectId });

    return {
      success: true,
      message: 'Your Swasth Bharat Yojna account and all personal data have been permanently deleted.',
    };
  }
}
