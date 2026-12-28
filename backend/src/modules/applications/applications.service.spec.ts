import { Test, TestingModule } from '@nestjs/testing';
import { getModelToken } from '@nestjs/mongoose';
import { NotFoundException, ForbiddenException, ConflictException } from '@nestjs/common';
import { Types } from 'mongoose';
import { ApplicationsService } from './applications.service';
import { Application } from './schemas/application.schema';
import { AdminAssignment } from '@/modules/super-admin/schemas/admin-assignment.schema';
import { User } from '@/modules/auth/schemas/user.schema';
import { MemberVerification } from '@/modules/verification/schemas/member-verification.schema';
import { AuditService } from '@/modules/audit/audit.service';
import { AdminScope } from './guards/admin-scope.guard';

describe('ApplicationsService', () => {
  let service: ApplicationsService;

  const mockAdminUser = {
    userId: '507f1f77bcf86cd799439001',
    role: 'admin' as const,
    email: 'admin.pune@swasthbharatyojna.com',
    sessionId: 'session_mock_1',
  };

  const adminScope: AdminScope = {
    districtCodes: ['pune'],
    schemeIds: ['pm-jay-ayushman-bharat'],
  };

  const mockAppInScope = {
    _id: new Types.ObjectId(),
    referenceId: 'CN-APP-2026-0001',
    citizenUserId: new Types.ObjectId(),
    citizenName: 'Rahul Patil',
    citizenMobile: '9876543210',
    state: 'maharashtra',
    district: 'pune',
    schemeId: 'pm-jay-ayushman-bharat',
    schemeName: 'Ayushman Bharat PM-JAY',
    status: 'submitted',
    documentReviews: [
      {
        documentId: 'doc_1',
        documentName: 'Aadhaar Card',
        category: 'identity_proof',
        status: 'pending_review',
      },
    ],
    additionalDocRequests: [],
    statusHistory: [],
    submittedAt: new Date(),
    save: jest.fn().mockResolvedValue(true),
    markModified: jest.fn(),
  };

  const mockAppOutOfScope = {
    ...mockAppInScope,
    _id: new Types.ObjectId(),
    referenceId: 'CN-APP-2026-0002',
    district: 'nagpur', // Out of scope for Pune admin
  };

  const mockApplicationModel = {
    aggregate: jest.fn(),
    countDocuments: jest.fn(),
    find: jest.fn(),
    findById: jest.fn(),
    findOne: jest.fn(),
  };

  const mockAssignmentModel = {
    findOne: jest.fn(),
  };

  const mockUserModel = {
    findById: jest.fn(),
  };

  const mockAuditService = {
    record: jest.fn().mockResolvedValue({}),
  };

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ApplicationsService,
        {
          provide: getModelToken(Application.name),
          useValue: mockApplicationModel,
        },
        {
          provide: getModelToken(AdminAssignment.name),
          useValue: mockAssignmentModel,
        },
        {
          provide: getModelToken(User.name),
          useValue: mockUserModel,
        },
        {
          provide: AuditService,
          useValue: mockAuditService,
        },
      ],
    }).compile();

    service = module.get<ApplicationsService>(ApplicationsService);
  });

  describe('getApplicationById (Scope Guarding)', () => {
    it('should throw NotFoundException if application does not exist', async () => {
      mockApplicationModel.findById.mockResolvedValue(null);
      mockApplicationModel.findOne.mockResolvedValue(null);

      await expect(
        service.getApplicationById('nonexistent_id', adminScope),
      ).rejects.toThrow(NotFoundException);
    });

    it('should throw ForbiddenException if application district or scheme is out of admin scope', async () => {
      mockApplicationModel.findOne.mockResolvedValue(mockAppOutOfScope);

      await expect(
        service.getApplicationById(mockAppOutOfScope._id.toString(), adminScope),
      ).rejects.toThrow(ForbiddenException);
    });

    it('should return application if it is within admin scope', async () => {
      mockApplicationModel.findOne.mockResolvedValue(mockAppInScope);

      const result = await service.getApplicationById(mockAppInScope._id.toString(), adminScope);
      expect(result.referenceId).toBe('CN-APP-2026-0001');
      expect(result.district).toBe('pune');
    });
  });

  describe('reviewDocument', () => {
    it('should throw ConflictException if document was already marked with identical decision', async () => {
      const appWithAcceptedDoc = {
        ...mockAppInScope,
        documentReviews: [
          {
            documentId: 'doc_1',
            documentName: 'Aadhaar Card',
            status: 'accepted',
          },
        ],
      };
      mockApplicationModel.findOne.mockResolvedValue(appWithAcceptedDoc);

      await expect(
        service.reviewDocument(
          mockAppInScope._id.toString(),
          'doc_1',
          { decision: 'accepted' },
          mockAdminUser,
          adminScope,
        ),
      ).rejects.toThrow(ConflictException);
    });

    it('should update document review status and write audit log', async () => {
      const app = {
        ...mockAppInScope,
        documentReviews: [
          {
            documentId: 'doc_1',
            documentName: 'Aadhaar Card',
            status: 'pending_review',
            reason: '',
          },
        ] as any[],
        save: jest.fn().mockResolvedValue(true),
        markModified: jest.fn(),
      };
      mockApplicationModel.findOne.mockResolvedValue(app);

      await service.reviewDocument(
        mockAppInScope._id.toString(),
        'doc_1',
        { decision: 'correction_required', reason: 'Blurry scan' },
        mockAdminUser,
        adminScope,
      );

      expect(app.documentReviews[0].status).toBe('correction_required');
      expect(app.documentReviews[0].reason).toBe('Blurry scan');
      expect(app.save).toHaveBeenCalled();
      expect(mockAuditService.record).toHaveBeenCalledWith(
        expect.objectContaining({
          category: 'document_review',
          affectedEntityId: 'CN-APP-2026-0001',
          status: 'correction_requested',
        }),
      );
    });
  });

  describe('transitionStatus', () => {
    it('should throw ConflictException on invalid status leap', async () => {
      const app = { ...mockAppInScope, status: 'submitted' };
      mockApplicationModel.findOne.mockResolvedValue(app);

      // submitted -> approved is an invalid jump (must go through under_review first)
      await expect(
        service.transitionStatus(
          mockAppInScope._id.toString(),
          { toStatus: 'approved' },
          mockAdminUser,
          adminScope,
        ),
      ).rejects.toThrow(ConflictException);
    });

    it('should throw ConflictException or BadRequestException if rejecting without a reason', async () => {
      const app = { ...mockAppInScope, status: 'under_review' };
      mockApplicationModel.findOne.mockResolvedValue(app);

      await expect(
        service.transitionStatus(
          mockAppInScope._id.toString(),
          { toStatus: 'rejected', reason: '' },
          mockAdminUser,
          adminScope,
        ),
      ).rejects.toThrow();
    });

    it('should successfully transition status and record in status history and audit log', async () => {
      const app = {
        ...mockAppInScope,
        status: 'submitted',
        statusHistory: [] as any[],
        save: jest.fn().mockResolvedValue(true),
        markModified: jest.fn(),
      };
      mockApplicationModel.findOne.mockResolvedValue(app);

      await service.transitionStatus(
        mockAppInScope._id.toString(),
        { toStatus: 'under_review' },
        mockAdminUser,
        adminScope,
      );

      expect(app.status).toBe('under_review');
      expect(app.statusHistory.length).toBe(1);
      expect(app.statusHistory[0].toStatus).toBe('under_review');
      expect(mockAuditService.record).toHaveBeenCalledWith(
        expect.objectContaining({
          category: 'application_workflow',
          status: 'completed',
        }),
      );
    });
  });

  describe('Citizen payment & admin approval gates', () => {
    it('rejects scheme application if citizen has not paid ₹50 verification fee', async () => {
      const citizenId = new Types.ObjectId().toString();
      const moduleWithVerif = await Test.createTestingModule({
        providers: [
          ApplicationsService,
          { provide: getModelToken(Application.name), useValue: mockApplicationModel },
          { provide: getModelToken(AdminAssignment.name), useValue: {} },
          { provide: getModelToken(User.name), useValue: {} },
          {
            provide: getModelToken(MemberVerification.name),
            useValue: {
              findOne: jest.fn().mockReturnValue({
                select: () => ({
                  lean: () => ({
                    exec: jest.fn().mockResolvedValue({ paymentStatus: 'not_started' }),
                  }),
                }),
              }),
            },
          },
          { provide: AuditService, useValue: mockAuditService },
        ],
      }).compile();

      const gatedService = moduleWithVerif.get<ApplicationsService>(ApplicationsService);
      await expect(
        gatedService.createCitizenApplication(
          citizenId,
          { schemeId: 'SBY-FREE-5L', schemeName: '5 lakh free insurance plan for 2 years' },
          { userId: citizenId, role: 'citizen', sessionId: 's1' },
        ),
      ).rejects.toThrow(ForbiddenException);
    });

    it('rejects application receipt until Admin approves the application', async () => {
      const citizenId = new Types.ObjectId();
      mockApplicationModel.findOne.mockReturnValue({
        lean: () => ({
          exec: jest.fn().mockResolvedValue({
            ...mockAppInScope,
            citizenUserId: citizenId,
            status: 'submitted',
          }),
        }),
      });

      await expect(
        service.getCitizenApplicationReceipt(citizenId.toString(), 'CN-APP-2026-0001'),
      ).rejects.toThrow(ForbiddenException);
    });

    it('returns application receipt once Admin approves the application', async () => {
      const citizenId = new Types.ObjectId();
      mockApplicationModel.findOne.mockReturnValue({
        lean: () => ({
          exec: jest.fn().mockResolvedValue({
            ...mockAppInScope,
            citizenUserId: citizenId,
            status: 'approved',
            statusHistory: [
              { toStatus: 'approved', timestamp: new Date('2026-12-28T10:00:00.000Z') },
            ],
          }),
        }),
      });

      const receipt = await service.getCitizenApplicationReceipt(
        citizenId.toString(),
        'CN-APP-2026-0001',
      );
      expect(receipt.receiptNumber).toBe('REC-CN-APP-2026-0001');
      expect(receipt.status).toBe('approved');
      expect(receipt.approvedAt).toBeDefined();
    });
  });

  describe('getApplicationDocumentDownloadPayload', () => {
    it('should enforce admin scope when downloading attached documents', async () => {
      mockApplicationModel.findOne.mockResolvedValue(mockAppOutOfScope);

      await expect(
        service.getApplicationDocumentDownloadPayload(
          mockAppOutOfScope._id.toString(),
          'doc_1',
          adminScope,
        ),
      ).rejects.toThrow(ForbiddenException);
    });

    it('should throw NotFoundException if document is not attached to the application', async () => {
      mockApplicationModel.findOne.mockResolvedValue(mockAppInScope);

      await expect(
        service.getApplicationDocumentDownloadPayload(
          mockAppInScope._id.toString(),
          'unattached_doc',
          adminScope,
        ),
      ).rejects.toThrow(NotFoundException);
    });
  });
});
