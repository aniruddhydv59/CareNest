import { Test, TestingModule } from '@nestjs/testing';
import { getModelToken } from '@nestjs/mongoose';
import { NotFoundException, BadRequestException, ConflictException } from '@nestjs/common';
import { Types } from 'mongoose';
import { SuperAdminService } from './super-admin.service';
import { User } from '@/modules/auth/schemas/user.schema';
import { AdminAssignment } from './schemas/admin-assignment.schema';
import { PlatformSettings } from './schemas/platform-settings.schema';
import { Application } from '@/modules/applications/schemas/application.schema';
import { HealthScheme } from '@/modules/catalog/schemas/health-scheme.schema';
import { AuditService } from '@/modules/audit/audit.service';

describe('SuperAdminService', () => {
  let service: SuperAdminService;

  const mockSuperAdmin = {
    userId: '507f1f77bcf86cd799439099',
    role: 'super_admin' as const,
    email: 'superadmin@swasthbharatyojna.com',
    sessionId: 'session_super_1',
  };

  const mockAdminId = '507f1f77bcf86cd799439001';
  const mockAdminObjectId = new Types.ObjectId(mockAdminId);

  const mockAdminUser = {
    _id: mockAdminObjectId,
    role: 'admin',
    email: 'admin.pune@swasthbharatyojna.com',
    displayName: 'Pune District Admin',
    status: 'active',
    save: jest.fn().mockResolvedValue(true),
  };

  const mockUserModel = {
    find: jest.fn(),
    findOne: jest.fn(),
    findById: jest.fn(),
    create: jest.fn(),
    countDocuments: jest.fn(),
  };

  const mockAssignmentModel = {
    find: jest.fn(),
    findOne: jest.fn(),
    findOneAndUpdate: jest.fn(),
  };

  const mockSettingsModel = {
    findOne: jest.fn(),
    create: jest.fn(),
    findOneAndUpdate: jest.fn(),
  };

  const mockApplicationModel = {
    countDocuments: jest.fn(),
  };

  const mockSchemeModel = {
    find: jest.fn(),
    findOne: jest.fn(),
    create: jest.fn(),
  };

  const mockAuditService = {
    record: jest.fn().mockResolvedValue({}),
    queryLogs: jest.fn().mockResolvedValue({ items: [], pagination: { totalCount: 0 } }),
  };

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        SuperAdminService,
        {
          provide: getModelToken(User.name),
          useValue: mockUserModel,
        },
        {
          provide: getModelToken(AdminAssignment.name),
          useValue: mockAssignmentModel,
        },
        {
          provide: getModelToken(PlatformSettings.name),
          useValue: mockSettingsModel,
        },
        {
          provide: getModelToken(Application.name),
          useValue: mockApplicationModel,
        },
        {
          provide: getModelToken(HealthScheme.name),
          useValue: mockSchemeModel,
        },
        {
          provide: AuditService,
          useValue: mockAuditService,
        },
      ],
    }).compile();

    service = module.get<SuperAdminService>(SuperAdminService);
  });

  describe('updateAdminStatus', () => {
    it('should throw NotFoundException if admin does not exist', async () => {
      mockUserModel.findOne.mockResolvedValue(null);

      await expect(
        service.updateAdminStatus(mockAdminId, 'inactive', mockSuperAdmin),
      ).rejects.toThrow(NotFoundException);
    });

    it('should toggle admin status and append an audit log', async () => {
      const adminToUpdate = { ...mockAdminUser, status: 'active', save: jest.fn().mockResolvedValue(true) };
      mockUserModel.findOne.mockResolvedValue(adminToUpdate);

      const result = await service.updateAdminStatus(mockAdminId, 'inactive', mockSuperAdmin);

      expect(result.status).toBe('inactive');
      expect(adminToUpdate.save).toHaveBeenCalled();
      expect(mockAuditService.record).toHaveBeenCalledWith(
        expect.objectContaining({
          category: 'admin_status',
          status: 'completed',
        }),
      );
    });
  });

  describe('assignAdmin (Overlap & Active Validation)', () => {
    it('should throw BadRequestException if admin is inactive', async () => {
      const inactiveAdmin = { ...mockAdminUser, status: 'inactive' };
      mockUserModel.findOne.mockResolvedValue(inactiveAdmin);

      await expect(
        service.assignAdmin(
          mockAdminId,
          { districtCodes: ['pune'], schemeIds: ['pm-jay-ayushman-bharat'] },
          mockSuperAdmin,
        ),
      ).rejects.toThrow(BadRequestException);
    });

    it('should detect district + scheme overlap and throw ConflictException if confirmOverlap is false', async () => {
      mockUserModel.findOne.mockResolvedValue(mockAdminUser);

      // Active admins lookup
      const otherAdminId = new Types.ObjectId();
      mockUserModel.find.mockReturnValue({
        select: jest.fn().mockReturnValue({
          lean: jest.fn().mockReturnValue({
            exec: jest.fn().mockResolvedValue([
              { _id: otherAdminId, displayName: 'Other Admin', email: 'other@swasthbharatyojna.com' },
            ]),
          }),
        }),
      });

      // Existing assignment with overlapping district and scheme
      mockAssignmentModel.find.mockReturnValue({
        lean: jest.fn().mockReturnValue({
          exec: jest.fn().mockResolvedValue([
            {
              adminUserId: otherAdminId,
              districtCodes: ['pune', 'mumbai'],
              schemeIds: ['pm-jay-ayushman-bharat'],
            },
          ]),
        }),
      });

      await expect(
        service.assignAdmin(
          mockAdminId,
          {
            districtCodes: ['pune'],
            schemeIds: ['pm-jay-ayushman-bharat'],
            confirmOverlap: false,
          },
          mockSuperAdmin,
        ),
      ).rejects.toThrow(ConflictException);
    });

    it('should allow overlap assignment when confirmOverlap is true and write audit log', async () => {
      mockUserModel.findOne.mockResolvedValue(mockAdminUser);

      const otherAdminId = new Types.ObjectId();
      mockUserModel.find.mockReturnValue({
        select: jest.fn().mockReturnValue({
          lean: jest.fn().mockReturnValue({
            exec: jest.fn().mockResolvedValue([
              { _id: otherAdminId, displayName: 'Other Admin', email: 'other@swasthbharatyojna.com' },
            ]),
          }),
        }),
      });

      mockAssignmentModel.find.mockReturnValue({
        lean: jest.fn().mockReturnValue({
          exec: jest.fn().mockResolvedValue([
            {
              adminUserId: otherAdminId,
              districtCodes: ['pune'],
              schemeIds: ['pm-jay-ayushman-bharat'],
            },
          ]),
        }),
      });

      const mockSavedAssignment = {
        _id: new Types.ObjectId(),
        adminUserId: mockAdminObjectId,
        districtCodes: ['pune'],
        schemeIds: ['pm-jay-ayushman-bharat'],
      };
      mockAssignmentModel.findOneAndUpdate.mockResolvedValue(mockSavedAssignment);

      const result = await service.assignAdmin(
        mockAdminId,
        {
          districtCodes: ['pune'],
          schemeIds: ['pm-jay-ayushman-bharat'],
          confirmOverlap: true,
        },
        mockSuperAdmin,
      );

      expect(result).toBeDefined();
      expect(mockAuditService.record).toHaveBeenCalledWith(
        expect.objectContaining({
          category: 'assignment',
          status: 'conflict_confirmed',
        }),
      );
    });
  });

  describe('updatePlatformSettings (Swasth Bharat Yojna Rule 1 Compliance)', () => {
    it('should reject branding or tagline claiming government or insurer authority', async () => {
      await expect(
        service.updatePlatformSettings(
          {
            platformDisplayName: 'Official Government Health Portal',
          },
          mockSuperAdmin,
        ),
      ).rejects.toThrow(BadRequestException);

      await expect(
        service.updatePlatformSettings(
          {
            platformTagline: 'Official Ayushman Card Issuer for all citizens',
          },
          mockSuperAdmin,
        ),
      ).rejects.toThrow(BadRequestException);
    });

    it('should accept valid assistance platform settings and write audit log', async () => {
      const mockUpdated = {
        _id: new Types.ObjectId(),
        platformDisplayName: 'Swasth Bharat Yojna Health Navigator',
        platformTagline: 'Independent Citizen Health Assistance Platform',
      };
      mockSettingsModel.findOneAndUpdate.mockResolvedValue(mockUpdated);

      const result = await service.updatePlatformSettings(
        {
          platformDisplayName: 'Swasth Bharat Yojna Health Navigator',
          platformTagline: 'Independent Citizen Health Assistance Platform',
        },
        mockSuperAdmin,
      );

      expect(result.platformDisplayName).toBe('Swasth Bharat Yojna Health Navigator');
      expect(mockAuditService.record).toHaveBeenCalledWith(
        expect.objectContaining({
          category: 'settings',
          status: 'completed',
        }),
      );
    });
  });

  describe('updateProfile', () => {
    it('should persist displayName and contactDisplay on Super Admin profile', async () => {
      const superUser = {
        _id: new Types.ObjectId(mockSuperAdmin.userId),
        role: 'super_admin',
        email: 'superadmin@swasthbharatyojna.com',
        displayName: 'Old Name',
        contactDisplay: '',
        save: jest.fn().mockResolvedValue(true),
      };
      mockUserModel.findById.mockResolvedValue(superUser);

      const updated = await service.updateProfile(
        mockSuperAdmin.userId,
        {
          displayName: 'New Governance Lead',
          contactDisplay: 'Operations Desk',
        },
        mockSuperAdmin,
      );

      expect(updated.displayName).toBe('New Governance Lead');
      expect(updated.contactDisplay).toBe('Operations Desk');
      expect(superUser.save).toHaveBeenCalled();
    });
  });

  describe('createAdmin', () => {
    it('should create an active admin with Argon2id password hash and emit audit log', async () => {
      mockUserModel.findOne.mockReturnValue({
        lean: () => ({ exec: jest.fn().mockResolvedValue(null) }),
      });
      const createdId = new Types.ObjectId();
      mockUserModel.create.mockResolvedValue({
        _id: createdId,
        adminCode: 'ADM-MH-02',
        displayName: 'District Officer Verma',
        email: 'admin.pune@swasthbharatyojna.com',
        contactDisplay: '+91 98765 43210',
        status: 'active',
        createdAt: new Date('2026-06-01T10:00:00.000Z'),
      });

      const created = await service.createAdmin(
        {
          displayName: 'District Officer Verma',
          email: 'Admin.Pune@swasthbharatyojna.com',
          adminCode: 'adm-mh-02',
          password: 'StrongAdminPass2026!',
          contactDisplay: '+91 98765 43210',
        },
        mockSuperAdmin,
      );

      expect(created._id).toBe(createdId.toString());
      expect(created.adminCode).toBe('ADM-MH-02');
      expect(created.email).toBe('admin.pune@swasthbharatyojna.com');
      expect(mockUserModel.create).toHaveBeenCalledWith(
        expect.objectContaining({
          role: 'admin',
          status: 'active',
          adminCode: 'ADM-MH-02',
          email: 'admin.pune@swasthbharatyojna.com',
          passwordHash: expect.stringMatching(/^\$argon2id\$/),
        }),
      );
      expect(mockAuditService.record).toHaveBeenCalledWith(
        expect.objectContaining({
          category: 'admin_status',
          status: 'completed',
        }),
      );
    });

    it('should reject duplicate email or adminCode with ConflictException', async () => {
      mockUserModel.findOne.mockReturnValue({
        lean: () => ({ exec: jest.fn().mockResolvedValue({ _id: mockAdminObjectId }) }),
      });

      await expect(
        service.createAdmin(
          {
            displayName: 'Duplicate Admin',
            email: 'admin.delhi@swasthbharatyojna.com',
            adminCode: 'ADM-DL-01',
            password: 'StrongAdminPass2026!',
          },
          mockSuperAdmin,
        ),
      ).rejects.toThrow(ConflictException);
    });
  });

  describe('listSchemes & createScheme', () => {
    it('should list schemes sorted by createdAt', async () => {
      mockSchemeModel.find.mockReturnValue({
        sort: () => ({
          select: () => ({
            lean: () => ({
              exec: jest.fn().mockResolvedValue([
                {
                  slug: 'sby-free-5l',
                  code: 'SBY-FREE-5L',
                  name: '5 lakh free insurance plan for 2 years',
                  category: 'preventive_care',
                  categoryLabel: 'Preventive Care',
                  indicativeBenefitCapInr: 500000,
                  summary: 'Free 5 lakh insurance plan.',
                },
              ]),
            }),
          }),
        }),
      });

      const items = await service.listSchemes();
      expect(items).toHaveLength(1);
      expect(items[0].schemeId).toBe('SBY-FREE-5L');
      expect(items[0].schemeName).toBe('5 lakh free insurance plan for 2 years');
    });

    it('should create a new scheme and emit audit log', async () => {
      mockSchemeModel.findOne.mockReturnValue({
        select: () => ({
          lean: () => ({ exec: jest.fn().mockResolvedValue(null) }),
        }),
      });
      mockSchemeModel.create.mockResolvedValue({
        _id: new Types.ObjectId(),
        slug: 'sby-mat-02',
        code: 'SBY-MAT-02',
        name: 'Maternal Care Plus',
        category: 'maternal_child',
        categoryLabel: 'Maternal & Child Care',
        indicativeBenefitCapInr: 200000,
        summary: 'Maternal care coverage.',
      });

      const created = await service.createScheme(
        {
          code: 'sby-mat-02',
          name: 'Maternal Care Plus',
          category: 'maternal_child',
          indicativeBenefitCapInr: 200000,
          summary: 'Maternal care coverage.',
        },
        mockSuperAdmin,
      );

      expect(created.schemeId).toBe('SBY-MAT-02');
      expect(created.schemeName).toBe('Maternal Care Plus');
      expect(mockSchemeModel.create).toHaveBeenCalledWith(
        expect.objectContaining({
          slug: 'sby-mat-02',
          code: 'SBY-MAT-02',
          name: 'Maternal Care Plus',
          category: 'maternal_child',
          categoryLabel: 'Maternal & Child Care',
          approvalStatus: 'owner_approved',
          isDemoData: false,
        }),
      );
      expect(mockAuditService.record).toHaveBeenCalledWith(
        expect.objectContaining({
          category: 'settings',
          status: 'completed',
        }),
      );
    });
  });
});
