import { NestFactory } from '@nestjs/core';
import { getConnectionToken, getModelToken } from '@nestjs/mongoose';
import { Connection, Model } from 'mongoose';
import { AppModule } from '@/app.module';
import { bulkUpsertInChunks, runInOptionalTransaction } from '../bulk-write.util';
import { StructuredLoggerService } from '@/infrastructure/logger/logger.service';
import { InsurancePlan } from '@/modules/catalog/schemas/insurance-plan.schema';
import { HealthScheme } from '@/modules/catalog/schemas/health-scheme.schema';
import { Hospital } from '@/modules/hospitals/schemas/hospital.schema';
import { User } from '@/modules/auth/schemas/user.schema';
import { CitizenProfile } from '@/modules/citizens/schemas/citizen-profile.schema';
import { Application } from '@/modules/applications/schemas/application.schema';
import { AdminAssignment } from '@/modules/super-admin/schemas/admin-assignment.schema';
import { PlatformSettings } from '@/modules/super-admin/schemas/platform-settings.schema';
import * as argon2 from 'argon2';
import {
  SEED_INSURANCE_PLANS,
  SEED_HEALTH_SCHEMES,
  SEED_HOSPITALS,
} from './catalog-seed.data';

async function runSeed() {
  const logger = new StructuredLoggerService();
  logger.info('Starting Swasth Bharat Yojna Database Seeding...');
  const app = await NestFactory.createApplicationContext(AppModule, { logger });

  try {
    const connection = app.get<Connection>(getConnectionToken());
    const planModel = app.get<Model<InsurancePlan>>(getModelToken(InsurancePlan.name));
    const schemeModel = app.get<Model<HealthScheme>>(getModelToken(HealthScheme.name));
    const hospitalModel = app.get<Model<Hospital>>(getModelToken(Hospital.name));
    const userModel = app.get<Model<User>>(getModelToken(User.name));
    const profileModel = app.get<Model<CitizenProfile>>(getModelToken(CitizenProfile.name));
    const applicationModel = app.get<Model<Application>>(getModelToken(Application.name));
    const assignmentModel = app.get<Model<AdminAssignment>>(getModelToken(AdminAssignment.name));
    const settingsModel = app.get<Model<PlatformSettings>>(getModelToken(PlatformSettings.name));

    // 0. Seed Users (Citizen, Active Admin, Inactive Admin, Super Admin)
    logger.info('Seeding System Users with Argon2id credentials...');
    const adminEmail = process.env.ADMIN_SEED_EMAIL || 'admin.delhi@swasthbharatyojna.com';
    const inactiveAdminEmail =
      process.env.INACTIVE_ADMIN_SEED_EMAIL || 'admin.inactive@swasthbharatyojna.com';
    const superAdminEmail =
      process.env.SUPER_ADMIN_SEED_EMAIL || 'superadmin@swasthbharatyojna.com';
    const adminPassword = process.env.ADMIN_SEED_PASSWORD || 'AdminPassword2026!';
    const superAdminPassword = process.env.SUPER_ADMIN_SEED_PASSWORD || 'SuperAdminPass2026!';
    const adminPasswordHash = await argon2.hash(adminPassword, { type: argon2.argon2id });
    const superAdminPasswordHash = await argon2.hash(superAdminPassword, { type: argon2.argon2id });

    // Active Admin
    const activeAdmin = await userModel.findOneAndUpdate(
      { adminCode: 'ADM-DL-01' },
      {
        role: 'admin',
        status: 'active',
        adminCode: 'ADM-DL-01',
        email: adminEmail,
        displayName: 'District Officer Sharma (ADM-DL-01)',
        passwordHash: adminPasswordHash,
      },
      { upsert: true, new: true },
    );

    // Inactive Admin (for testing deactivation enforcement)
    await userModel.findOneAndUpdate(
      { adminCode: 'ADM-DL-INACTIVE' },
      {
        role: 'admin',
        status: 'inactive',
        adminCode: 'ADM-DL-INACTIVE',
        email: inactiveAdminEmail,
        displayName: 'Inactive Officer (ADM-DL-INACTIVE)',
        passwordHash: adminPasswordHash,
      },
      { upsert: true, new: true },
    );

    // Super Admin
    const superAdmin = await userModel.findOneAndUpdate(
      { role: 'super_admin' },
      {
        role: 'super_admin',
        status: 'active',
        email: superAdminEmail,
        superAdminCode: 'SADM-MAIN-01',
        displayName: 'Platform Governance Lead',
        passwordHash: superAdminPasswordHash,
      },
      { upsert: true, new: true },
    );

    // Demo Citizen
    const citizen = await userModel.findOneAndUpdate(
      { mobileNumber: '9876543210' },
      {
        role: 'citizen',
        status: 'active',
        mobileNumber: '9876543210',
        displayName: 'Rajesh Kumar (Citizen Demo)',
      },
      { upsert: true, new: true },
    );
    logger.info('Upserted system users (Citizen, Active Admin, Inactive Admin, Super Admin).');

    // 1. Seed Citizen Profile (7/7 Complete)
    await profileModel.findOneAndUpdate(
      { userId: citizen._id },
      {
        userId: citizen._id,
        fullName: 'Rajesh Kumar',
        dateOfBirth: '1988-06-15',
        gender: 'male',
        stateCode: 'delhi',
        stateLabel: 'Delhi',
        districtCode: 'south_delhi',
        districtLabel: 'South Delhi',
        fullAddress: 'Flat 402, Shivalik Enclave, Saket, South Delhi 110017',
      },
      { upsert: true, new: true },
    );
    logger.info('Upserted 7/7 complete Citizen Profile for Rajesh Kumar.');

    // 2. Seed Admin Assignment for ADM-DL-01
    await assignmentModel.findOneAndUpdate(
      { adminUserId: activeAdmin._id },
      {
        adminUserId: activeAdmin._id,
        districtCodes: ['south_delhi', 'new_delhi', 'pune'],
        schemeIds: ['pm-jay-ayushman-bharat', 'mjpjay-maharashtra', 'delhi-arogya-kosh'],
        updatedBySuperAdminId: superAdmin._id,
      },
      { upsert: true, new: true },
    );
    logger.info('Upserted Admin Assignment (districts: south_delhi, new_delhi, pune).');

    // 3. Seed Platform Settings Singleton
    await settingsModel.findOneAndUpdate(
      { key: 'default' },
      {
        key: 'default',
        platformDisplayName: 'Swasth Bharat Yojna',
        platformTagline: 'Independent Public Health Assistance Platform',
        defaultLanguage: 'en',
        supportedLanguages: ['en', 'hi'],
        sessionTimeoutMinutesInfo: 15,
        supportContactEmail: process.env.SUPPORT_CONTACT_EMAIL || 'support.sbyhealthservices@gmail.com',
        supportContactPhone: '+91 1800 123 4567',
        updatedBySuperAdminId: superAdmin._id,
      },
      { upsert: true, new: true },
    );
    logger.info('Upserted Platform Settings singleton.');

    // 4-6. Seed Insurance Plans, Health Schemes, and Hospitals in chunked bulk writes
    logger.info('Seeding Insurance Plans, Health Schemes, and Hospitals (chunked bulkWrite)...');
    const catalogSummary = await runInOptionalTransaction(connection, async (session) => {
      const plansResult = await bulkUpsertInChunks(
        planModel,
        SEED_INSURANCE_PLANS,
        (plan) => ({
          updateOne: {
            filter: { slug: plan.slug },
            update: { $set: plan },
            upsert: true,
          },
        }),
        { session },
      );

      const schemesResult = await bulkUpsertInChunks(
        schemeModel,
        SEED_HEALTH_SCHEMES,
        (scheme) => ({
          updateOne: {
            filter: { slug: scheme.slug },
            update: { $set: scheme },
            upsert: true,
          },
        }),
        { session },
      );

      const hospitalsResult = await bulkUpsertInChunks(
        hospitalModel,
        SEED_HOSPITALS,
        (hospital) => ({
          updateOne: {
            filter: { slug: hospital.slug },
            update: { $set: hospital },
            upsert: true,
          },
        }),
        { session },
      );

      return { plansResult, schemesResult, hospitalsResult };
    });
    logger.info(
      `Bulk-upserted ${catalogSummary.plansResult.totalOperations} plans (${catalogSummary.plansResult.batches} batch), ` +
        `${catalogSummary.schemesResult.totalOperations} schemes (${catalogSummary.schemesResult.batches} batch), ` +
        `${catalogSummary.hospitalsResult.totalOperations} hospitals (${catalogSummary.hospitalsResult.batches} batch).`,
    );

    // 7. Seed Sample Applications in Admin Scope
    const sampleApps = [
      {
        referenceId: 'CN-APP-2026-0001',
        citizenUserId: citizen._id,
        citizenName: 'Rajesh Kumar',
        citizenMobile: '9876543210',
        state: 'delhi',
        district: 'south_delhi',
        schemeId: 'pm-jay-ayushman-bharat',
        schemeName: 'Ayushman Bharat PM-JAY',
        status: 'under_review' as const,
        documentReviews: [
          {
            documentId: 'doc_aadhaar_001',
            documentName: 'Aadhaar Card (Front & Back)',
            category: 'identity_proof',
            status: 'pending_review' as const,
          },
          {
            documentId: 'doc_income_001',
            documentName: 'Income Certificate (FY 2025-26)',
            category: 'income_proof',
            status: 'pending_review' as const,
          },
        ],
        additionalDocRequests: [],
        statusHistory: [
          {
            fromStatus: 'submitted',
            toStatus: 'under_review',
            reason: 'Initial assignment to District Officer Sharma',
            actorUserId: activeAdmin._id,
            actorRole: 'admin',
            timestamp: new Date(Date.now() - 3600000),
          },
        ],
        submittedAt: new Date(Date.now() - 86400000),
      },
      {
        referenceId: 'CN-APP-2026-0002',
        citizenUserId: citizen._id,
        citizenName: 'Sunita Devi',
        citizenMobile: '9812345678',
        state: 'delhi',
        district: 'south_delhi',
        schemeId: 'pm-jay-ayushman-bharat',
        schemeName: 'Ayushman Bharat PM-JAY',
        status: 'submitted' as const,
        documentReviews: [
          {
            documentId: 'doc_aadhaar_002',
            documentName: 'Aadhaar Card',
            category: 'identity_proof',
            status: 'pending_review' as const,
          },
        ],
        additionalDocRequests: [],
        statusHistory: [],
        submittedAt: new Date(Date.now() - 3600000 * 4),
      },
    ];

    const appBatchSummary = await runInOptionalTransaction(connection, (session) =>
      bulkUpsertInChunks(
        applicationModel,
        sampleApps,
        (appItem) => ({
          updateOne: {
            filter: { referenceId: appItem.referenceId },
            update: { $set: appItem },
            upsert: true,
          },
        }),
        { session },
      ),
    );
    logger.info(
      `Bulk-upserted ${appBatchSummary.totalOperations} sample applications for South Delhi (${appBatchSummary.batches} batch).`,
    );

    logger.info('Swasth Bharat Yojna Database seeding completed successfully!');
  } catch (err) {
    logger.error(
      'Seeding failed with error',
      err instanceof Error ? err.stack : String(err),
    );
    process.exit(1);
  } finally {
    await app.close();
  }
}

runSeed();
