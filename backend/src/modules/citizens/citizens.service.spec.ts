import { Test, TestingModule } from '@nestjs/testing';
import { getModelToken } from '@nestjs/mongoose';
import { ForbiddenException, BadRequestException } from '@nestjs/common';
import { Types } from 'mongoose';
import { CitizensService } from './citizens.service';
import { CitizenProfile } from './schemas/citizen-profile.schema';
import { FamilyMember } from './schemas/family-member.schema';
import { CitizenDocument } from './schemas/citizen-document.schema';
import { Hospital } from '@/modules/hospitals/schemas/hospital.schema';
import { User } from '@/modules/auth/schemas/user.schema';
import { DOCUMENT_STORAGE_PORT } from '@/infrastructure/integrations/ports/document-storage.port';

describe('CitizensService', () => {
  let service: CitizensService;

  const userAId = '507f1f77bcf86cd799439011';
  const userBId = '507f1f77bcf86cd799439022';

  const mockFamilyMemberUserA = {
    _id: '607f1f77bcf86cd7994390aa',
    citizenUserId: new Types.ObjectId(userAId),
    fullName: 'Priya Sharma',
    relationship: 'spouse',
    dateOfBirth: '1990-05-12',
    gender: 'female',
    deletedAt: null,
  };

  const mockProfileModel = {
    findOne: jest.fn(),
    create: jest.fn(),
    findOneAndUpdate: jest.fn(),
  };

  const mockFamilyModel = {
    find: jest.fn(),
    findById: jest.fn(),
    create: jest.fn(),
    findByIdAndUpdate: jest.fn(),
  };

  const mockDocumentModel = {
    find: jest.fn(),
    findById: jest.fn(),
    create: jest.fn(),
    findByIdAndUpdate: jest.fn(),
  };

  const mockHospitalModel = {
    find: jest.fn(),
    findOne: jest.fn(),
  };

  const mockUserModel = {
    findById: jest.fn().mockResolvedValue({
      _id: new Types.ObjectId(userAId),
      mobileNumber: '9876543210',
      displayName: 'Ramesh Sharma',
    }),
    findByIdAndUpdate: jest.fn().mockResolvedValue({}),
  };

  const mockStorageAdapter = {
    upload: jest.fn().mockResolvedValue({
      storageKey: 'doc_test_123.pdf',
      sha256: 'abc123hash',
    }),
    getSignedDownloadUrl: jest.fn().mockResolvedValue('/download/doc_test_123.pdf'),
    delete: jest.fn().mockResolvedValue(true),
  };

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CitizensService,
        {
          provide: getModelToken(CitizenProfile.name),
          useValue: mockProfileModel,
        },
        {
          provide: getModelToken(FamilyMember.name),
          useValue: mockFamilyModel,
        },
        {
          provide: getModelToken(CitizenDocument.name),
          useValue: mockDocumentModel,
        },
        {
          provide: getModelToken(Hospital.name),
          useValue: mockHospitalModel,
        },
        {
          provide: getModelToken(User.name),
          useValue: mockUserModel,
        },
        {
          provide: DOCUMENT_STORAGE_PORT,
          useValue: mockStorageAdapter,
        },
      ],
    }).compile();

    service = module.get<CitizensService>(CitizensService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('Readiness Evaluation', () => {
    it('should correctly evaluate readiness score 7/7 for complete profile', () => {
      const completeProfile: any = {
        fullName: 'Ramesh Sharma',
        dateOfBirth: '1985-04-10',
        gender: 'male',
        stateLabel: 'Delhi',
        districtLabel: 'Central Delhi',
        fullAddress: 'Plot 42, Barakhamba Road, New Delhi',
      };

      const result = service.evaluateReadiness(completeProfile, '9876543210');
      expect(result.completedCount).toBe(7);
      expect(result.isReady).toBe(true);
    });

    it('should evaluate incomplete readiness score when address or DOB is missing', () => {
      const incompleteProfile: any = {
        fullName: 'Ramesh Sharma',
        gender: 'male',
        fullAddress: '',
      };

      const result = service.evaluateReadiness(incompleteProfile, '9876543210');
      expect(result.completedCount).toBeLessThan(7);
      expect(result.isReady).toBe(false);
    });
  });

  describe('Family Members & Owner Isolation', () => {
    it('should allow citizen to add family member with strict relationship', async () => {
      mockFamilyModel.create.mockResolvedValueOnce(mockFamilyMemberUserA);

      const result = await service.addFamilyMember(userAId, {
        fullName: 'Priya Sharma',
        relationship: 'spouse',
        dateOfBirth: '1990-05-12',
        gender: 'female',
      });

      expect(result.fullName).toBe('Priya Sharma');
      expect(result.relationship).toBe('spouse');
      expect(mockFamilyModel.create).toHaveBeenCalledWith(
        expect.objectContaining({
          relationship: 'spouse',
          citizenUserId: new Types.ObjectId(userAId),
        }),
      );
    });

    it('should allow citizen to add sibling family member', async () => {
      const siblingRecord = {
        _id: '507f1f77bcf86cd799439044',
        citizenUserId: { toString: () => userAId },
        fullName: 'Arjun Sharma',
        relationship: 'sibling',
        dateOfBirth: '1994-08-18',
        gender: 'male',
      };
      mockFamilyModel.create.mockResolvedValueOnce(siblingRecord);

      const result = await service.addFamilyMember(userAId, {
        fullName: 'Arjun Sharma',
        relationship: 'sibling',
        dateOfBirth: '1994-08-18',
        gender: 'male',
      });

      expect(result.fullName).toBe('Arjun Sharma');
      expect(result.relationship).toBe('sibling');
      expect(mockFamilyModel.create).toHaveBeenCalledWith(
        expect.objectContaining({
          relationship: 'sibling',
          citizenUserId: new Types.ObjectId(userAId),
        }),
      );
    });

    it('should enforce owner isolation: User B cannot access User A family member', async () => {
      mockFamilyModel.findById.mockResolvedValueOnce(mockFamilyMemberUserA);

      await expect(
        service.getFamilyMemberById(userBId, mockFamilyMemberUserA._id),
      ).rejects.toThrow(ForbiddenException);
    });
  });

  describe('Document Upload & Security Verification', () => {
    it('should upload valid PDF file', async () => {
      const pdfBuffer = Buffer.from('%PDF-1.4 mock content');
      mockDocumentModel.create.mockImplementation((data) =>
        Promise.resolve({ _id: 'doc_01', ...data }),
      );

      const result = await service.uploadDocument(
        userAId,
        {
          buffer: pdfBuffer,
          originalname: 'aadhaar.pdf',
          mimetype: 'application/pdf',
          size: pdfBuffer.length,
        },
        {
          name: 'Aadhaar Card',
          category: 'identity_proof',
          associatedPersonType: 'self',
        },
      );

      expect(result.name).toBe('Aadhaar Card');
      expect(mockStorageAdapter.upload).toHaveBeenCalledWith(
        expect.objectContaining({
          originalFileName: 'aadhaar.pdf',
          mimeType: 'application/pdf',
        }),
      );
    });

    it('should reject invalid file types with BadRequestException', async () => {
      await expect(
        service.uploadDocument(
          userAId,
          {
            buffer: Buffer.from('executable binary code'),
            originalname: 'virus.exe',
            mimetype: 'application/x-msdownload',
            size: 200,
          },
          {
            name: 'Malware',
            category: 'other_documents',
            associatedPersonType: 'self',
          },
        ),
      ).rejects.toThrow(BadRequestException);
    });
  });

  describe('Profile Update & Mobile Normalization', () => {
    it('should evaluate 7/7 readiness for 91-prefixed Indian mobile number', () => {
      const readiness = service.evaluateReadiness(
        {
          fullName: 'Ajit Kumar',
          dateOfBirth: '2008-06-10',
          gender: 'male',
          stateLabel: 'Uttar Pradesh',
          districtLabel: 'Lucknow',
          fullAddress: '287, Village Husainpur Hasanpur Amroha UP 244242',
        } as any,
        '919759122042',
      );
      expect(readiness.isReady).toBe(true);
      expect(readiness.missingFields).toEqual([]);
    });

    it('should persist email and demographic fields in updateProfile without throwing', async () => {
      mockProfileModel.findOneAndUpdate.mockResolvedValue({
        _id: 'prof_1',
        userId: new Types.ObjectId(userAId),
        fullName: 'Ajit Kumar',
        email: 'ajit@example.com',
        dateOfBirth: '2008-06-10',
        gender: 'male',
        stateCode: 'UP',
        stateLabel: 'Uttar Pradesh',
        districtCode: 'UP_LKO',
        districtLabel: 'Lucknow',
        fullAddress: '287, Village Husainpur Hasanpur Amroha UP 244242',
        preferredHospitalIds: [],
      });

      const res = await service.updateProfile(userAId, {
        fullName: 'Ajit Kumar',
        email: 'ajit@example.com',
        dateOfBirth: '2008-06-10',
        gender: 'male',
        stateCode: 'UP',
        stateLabel: 'Uttar Pradesh',
        districtCode: 'UP_LKO',
        districtLabel: 'Lucknow',
        fullAddress: '287, Village Husainpur Hasanpur Amroha UP 244242',
      });

      expect(res.profile.email).toBe('ajit@example.com');
      expect(res.readiness.isReady).toBe(true);
    });

    it('should not overwrite an existing verified mobileNumber during updateProfile', async () => {
      mockProfileModel.findOneAndUpdate.mockResolvedValue({
        _id: 'prof_1',
        userId: new Types.ObjectId(userAId),
        fullName: 'Ramesh Sharma',
        preferredHospitalIds: [],
      });

      await service.updateProfile(userAId, {
        fullName: 'Ramesh Sharma',
        mobileNumber: '9999999999',
      });

      expect(mockUserModel.findByIdAndUpdate).toHaveBeenCalledWith(
        expect.anything(),
        { $set: { displayName: 'Ramesh Sharma' } },
      );
    });
  });
});
