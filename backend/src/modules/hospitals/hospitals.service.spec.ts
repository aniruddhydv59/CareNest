import { Test, TestingModule } from '@nestjs/testing';
import { getModelToken } from '@nestjs/mongoose';
import { NotFoundException } from '@nestjs/common';
import { HospitalsService } from './hospitals.service';
import { Hospital } from './schemas/hospital.schema';

describe('HospitalsService', () => {
  let service: HospitalsService;

  const mockVerifiedHospital = {
    slug: 'aiims-new-delhi',
    name: 'All India Institute of Medical Sciences (AIIMS)',
    nameLower: 'all india institute of medical sciences (aiims)',
    address: 'Ansari Nagar, New Delhi',
    state: 'Delhi',
    district: 'New Delhi',
    pinCode: '110029',
    verificationStatus: 'verified',
    recordKind: 'real_verified',
    verificationEvidenceRef: 'EV-DELHI-MOH-01',
    verificationSummaryEn: 'Verified public super-specialty hospital.',
    verificationSummaryHi: 'सत्यापित सुपर-स्पेशियलिटी अस्पताल।',
    insurerNetworkClaimed: false,
    cashlessClaimed: false,
    lastVerifiedAt: new Date(),
  };

  const mockDemoFixture = {
    slug: 'demo-pending-hospital',
    name: 'Swasth Bharat Yojna Demo Clinic',
    nameLower: 'swasth bharat yojna demo clinic',
    verificationStatus: 'pending',
    recordKind: 'demo_fixture',
  };

  const mockHospitalModel = {
    find: jest.fn().mockImplementation((query) => {
      // Mock locations or public search
      if (query.verificationStatus === 'verified' && query.recordKind === 'real_verified') {
        return {
          select: jest.fn().mockReturnThis(),
          sort: jest.fn().mockReturnThis(),
          skip: jest.fn().mockReturnThis(),
          limit: jest.fn().mockReturnThis(),
          lean: jest.fn().mockReturnThis(),
          exec: jest.fn().mockResolvedValue([mockVerifiedHospital]),
        };
      }
      return {
        select: jest.fn().mockReturnThis(),
        sort: jest.fn().mockReturnThis(),
        skip: jest.fn().mockReturnThis(),
        limit: jest.fn().mockReturnThis(),
        lean: jest.fn().mockReturnThis(),
        exec: jest.fn().mockResolvedValue([]),
      };
    }),
    findOne: jest.fn().mockImplementation((query) => {
      if (
        query.slug === mockVerifiedHospital.slug &&
        query.verificationStatus === 'verified' &&
        query.recordKind === 'real_verified'
      ) {
        return {
          select: jest.fn().mockReturnThis(),
          lean: jest.fn().mockReturnThis(),
          exec: jest.fn().mockResolvedValue(mockVerifiedHospital),
        };
      }
      return {
        select: jest.fn().mockReturnThis(),
        lean: jest.fn().mockReturnThis(),
        exec: jest.fn().mockResolvedValue(null),
      };
    }),
    countDocuments: jest.fn().mockResolvedValue(1),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        HospitalsService,
        {
          provide: getModelToken(Hospital.name),
          useValue: mockHospitalModel,
        },
      ],
    }).compile();

    service = module.get<HospitalsService>(HospitalsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('getLocations', () => {
    it('should aggregate location hierarchy from verified real records', async () => {
      const locations = await service.getLocations();
      expect(locations).toBeDefined();
      expect(locations).toHaveLength(1);
      expect(locations[0].state).toBe('Delhi');
      expect(locations[0].districts[0].district).toBe('New Delhi');
      expect(locations[0].districts[0].pinCodes).toContain('110029');
    });
  });

  describe('findPublicHospitals', () => {
    it('should strictly filter to verified real hospitals only', async () => {
      const result = await service.findPublicHospitals({});
      expect(result.records).toHaveLength(1);
      expect(result.records[0].id).toBe('aiims-new-delhi');
      expect(result.records[0].verifiedDetails.recordKind).toBe('real_verified');
      expect(result.records[0].verifiedDetails.insurerNetworkClaimed).toBe(false);
      expect(result.records[0].verifiedDetails.cashlessClaimed).toBe(false);
    });

    it('should return paginated meta response', async () => {
      const result = await service.findPublicHospitals({ page: 1, limit: 10 });
      expect(result.total).toBe(1);
      expect(result.page).toBe(1);
      expect(result.limit).toBe(10);
      expect(result.totalPages).toBe(1);
    });
  });

  describe('findPublicHospitalById', () => {
    it('should return verified hospital by slug', async () => {
      const hospital = await service.findPublicHospitalById('aiims-new-delhi');
      expect(hospital).toBeDefined();
      expect(hospital.id).toBe('aiims-new-delhi');
      expect(hospital.verificationStatus).toBe('verified');
      expect(hospital.verifiedDetails.verificationEvidenceRef).toBe('EV-DELHI-MOH-01');
    });

    it('should reject demo fixtures or unverified hospitals with NotFoundException', async () => {
      await expect(
        service.findPublicHospitalById(mockDemoFixture.slug),
      ).rejects.toThrow(NotFoundException);
    });
  });
});
