import { Test, TestingModule } from '@nestjs/testing';
import { getModelToken } from '@nestjs/mongoose';
import { NotFoundException } from '@nestjs/common';
import { CatalogService } from './catalog.service';
import { InsurancePlan } from './schemas/insurance-plan.schema';
import { HealthScheme } from './schemas/health-scheme.schema';
import { ContactInquiry } from './schemas/contact-inquiry.schema';

describe('CatalogService', () => {
  let service: CatalogService;

  const mockPlans = [
    {
      slug: 'family-shield-5l',
      code: 'CN-PLAN-FAM05',
      name: 'Family Shield Essential',
      category: 'family_floater',
      sumInsuredInr: 500000,
      isActive: true,
    },
    {
      slug: 'individual-secure-3l',
      code: 'CN-PLAN-IND03',
      name: 'Individual Secure Starter',
      category: 'individual',
      sumInsuredInr: 300000,
      isActive: true,
    },
  ];

  const mockSchemes = [
    {
      slug: 'care-preventive-family',
      code: 'CN-SCH-PRV01',
      name: 'Community Preventive Screening Assistance',
      category: 'preventive_care',
      approvalStatus: 'owner_approved',
    },
    {
      slug: 'unapproved-draft-scheme',
      code: 'CN-SCH-DRAFT01',
      name: 'Draft Scheme',
      category: 'preventive_care',
      approvalStatus: 'draft',
    },
  ];

  const mockPlanModel = {
    find: jest.fn().mockReturnValue({
      select: jest.fn().mockReturnThis(),
      sort: jest.fn().mockReturnThis(),
      lean: jest.fn().mockReturnThis(),
      exec: jest.fn().mockResolvedValue(mockPlans),
    }),
    findOne: jest.fn().mockImplementation((query) => {
      const match = mockPlans.find(
        (p) => p.slug === query.$or[0].slug && p.isActive === query.isActive,
      );
      return {
        select: jest.fn().mockReturnThis(),
        lean: jest.fn().mockReturnThis(),
        exec: jest.fn().mockResolvedValue(match || null),
      };
    }),
  };

  const mockSchemeModel = {
    find: jest.fn().mockImplementation((query) => {
      const filtered = mockSchemes.filter(
        (s) => s.approvalStatus === query.approvalStatus,
      );
      return {
        select: jest.fn().mockReturnThis(),
        sort: jest.fn().mockReturnThis(),
        lean: jest.fn().mockReturnThis(),
        exec: jest.fn().mockResolvedValue(filtered),
      };
    }),
    findOne: jest.fn().mockImplementation((query) => {
      const match = mockSchemes.find(
        (s) =>
          s.slug === query.$or[0].slug &&
          s.approvalStatus === query.approvalStatus,
      );
      return {
        select: jest.fn().mockReturnThis(),
        lean: jest.fn().mockReturnThis(),
        exec: jest.fn().mockResolvedValue(match || null),
      };
    }),
  };

  const mockContactModel = {
    create: jest.fn().mockImplementation((dto) =>
      Promise.resolve({
        _id: '507f1f77bcf86cd799439011',
        ...dto,
        status: 'received',
        createdAt: new Date(),
      }),
    ),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CatalogService,
        {
          provide: getModelToken(InsurancePlan.name),
          useValue: mockPlanModel,
        },
        {
          provide: getModelToken(HealthScheme.name),
          useValue: mockSchemeModel,
        },
        {
          provide: getModelToken(ContactInquiry.name),
          useValue: mockContactModel,
        },
      ],
    }).compile();

    service = module.get<CatalogService>(CatalogService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('findPlans', () => {
    it('should return active plans', async () => {
      const plans = await service.findPlans({});
      expect(plans).toHaveLength(2);
      expect(mockPlanModel.find).toHaveBeenCalledWith({ isActive: true });
    });

    it('should find plan by slug', async () => {
      const plan = await service.findPlanById('family-shield-5l');
      expect(plan).toBeDefined();
      expect(plan.slug).toBe('family-shield-5l');
    });

    it('should throw NotFoundException for unknown plan', async () => {
      await expect(service.findPlanById('unknown-plan')).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('findSchemes (Owner-Approved Rule)', () => {
    it('should strictly filter to owner_approved schemes only', async () => {
      const schemes = await service.findSchemes({});
      expect(schemes).toHaveLength(1);
      expect(schemes[0].slug).toBe('care-preventive-family');
      expect(schemes[0].approvalStatus).toBe('owner_approved');
    });

    it('should return owner-approved scheme by slug', async () => {
      const scheme = await service.findSchemeById('care-preventive-family');
      expect(scheme).toBeDefined();
      expect(scheme.approvalStatus).toBe('owner_approved');
    });

    it('should reject draft or unapproved schemes with NotFoundException', async () => {
      await expect(
        service.findSchemeById('unapproved-draft-scheme'),
      ).rejects.toThrow(NotFoundException);
    });
  });

  describe('createContactInquiry', () => {
    it('should create inquiry with received status', async () => {
      const result = await service.createContactInquiry({
        fullName: 'Aarav Patel',
        email: 'aarav.patel@example.com',
        topic: 'plans',
        message: 'Need help comparing family floater options.',
      });

      expect(result.inquiryId).toBe('507f1f77bcf86cd799439011');
      expect(result.status).toBe('received');
      expect(result.fullName).toBe('Aarav Patel');
    });
  });

  describe('search & region regex safety', () => {
    it('should escape special regex characters in plan and scheme queries without throwing', async () => {
      await expect(service.findPlans({ search: 'c++ (shield[5l' })).resolves.toBeDefined();
      await expect(
        service.findSchemes({ region: 'delhi[central', search: 'care*(test' }),
      ).resolves.toBeDefined();
    });
  });

  describe('getPublicCatalogFragment', () => {
    it('caches locale-specific HTML fragments with a dynamic session hole and reduces DB queries', async () => {
      mockPlanModel.find.mockClear();
      mockSchemeModel.find.mockClear();

      const enMiss = await service.getPublicCatalogFragment('en');
      expect(enMiss.cacheStatus).toBe('MISS');
      expect(enMiss.value).toContain('lang="en"');
      expect(enMiss.value).toContain('data-carenest-hole="citizen-session"');
      expect(enMiss.value).toContain('Family Shield Essential');
      expect(enMiss.value).toContain('Community Preventive Screening Assistance');

      const findCallsAfterFirst = mockPlanModel.find.mock.calls.length;

      const enHit = await service.getPublicCatalogFragment('en-US');
      expect(enHit.cacheStatus).toBe('HIT');
      expect(enHit.eTag).toBe(enMiss.eTag);
      expect(mockPlanModel.find.mock.calls.length).toBe(findCallsAfterFirst);

      // Hindi locale uses an isolated cache entry
      const hiMiss = await service.getPublicCatalogFragment('hi');
      expect(hiMiss.cacheStatus).toBe('MISS');
      expect(hiMiss.value).toContain('lang="hi"');
      expect(hiMiss.eTag).not.toBe(enMiss.eTag);

      // Invalidation clears cached fragments
      expect(service.invalidateCatalogCache()).toBe(2);
      const enAfterInvalidate = await service.getPublicCatalogFragment('en');
      expect(enAfterInvalidate.cacheStatus).toBe('MISS');
    });
  });
});
