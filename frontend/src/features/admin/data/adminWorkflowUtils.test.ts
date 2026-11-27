import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  applyApplicationStatusTransition,
  applyDocumentReviewAction,
  createAdditionalDocumentRequest,
  EMPTY_WORKFLOW_OVERLAY,
  getAllowedStatusTransitions,
  isStatusTransitionAllowed,
  MAX_WORKFLOW_REASON_LENGTH,
} from './adminWorkflowUtils';
import {
  DEMO_ADMIN_ASSIGNMENT_SCOPE,
  MOCK_ADMIN_APPLICATIONS,
} from './mockAdminApplications';

const DEMO_ACTOR = 'Admin Demo (ADM-DL-01)';

describe('Phase 5.4 — Document Review & Application Workflow Utilities', () => {
  describe('Document Review Actions', () => {
    it('accepts a scoped document, prevents duplicate acceptance, and records review history', () => {
      const res1 = applyDocumentReviewAction(
        EMPTY_WORKFLOW_OVERLAY,
        MOCK_ADMIN_APPLICATIONS,
        DEMO_ADMIN_ASSIGNMENT_SCOPE,
        'app-demo-001',
        'doc-demo-101',
        'accepted_demo',
        '',
        DEMO_ACTOR,
        '2026-03-24T10:00:00.000Z',
      );
      assert.equal(res1.ok, true);
      if (!res1.ok) return;

      assert.equal(res1.nextOverlay.documentStatusByDocId['doc-demo-101'], 'accepted_demo');
      assert.equal(res1.nextOverlay.documentHistory.length, 1);
      assert.equal(res1.entry.actorLabel, DEMO_ACTOR);
      assert.equal(res1.entry.timestamp, '2026-03-24T10:00:00.000Z');
      // Verify doc-demo-102 remains unaffected (document isolation)
      assert.equal(res1.nextOverlay.documentStatusByDocId['doc-demo-102'], undefined);

      // Duplicate accept action must be blocked
      const dup = applyDocumentReviewAction(
        res1.nextOverlay,
        MOCK_ADMIN_APPLICATIONS,
        DEMO_ADMIN_ASSIGNMENT_SCOPE,
        'app-demo-001',
        'doc-demo-101',
        'accepted_demo',
        '',
        DEMO_ACTOR,
        '2026-03-24T10:05:00.000Z',
      );
      assert.deepEqual(dup, { ok: false, error: 'duplicate_action' });
    });

    it('enforces mandatory meaningful reason for correction-required and orders history newest first', () => {
      const emptyReason = applyDocumentReviewAction(
        EMPTY_WORKFLOW_OVERLAY,
        MOCK_ADMIN_APPLICATIONS,
        DEMO_ADMIN_ASSIGNMENT_SCOPE,
        'app-demo-001',
        'doc-demo-101',
        'correction_required_demo',
        '   ',
        DEMO_ACTOR,
      );
      assert.deepEqual(emptyReason, { ok: false, error: 'reason_empty' });

      const shortReason = applyDocumentReviewAction(
        EMPTY_WORKFLOW_OVERLAY,
        MOCK_ADMIN_APPLICATIONS,
        DEMO_ADMIN_ASSIGNMENT_SCOPE,
        'app-demo-001',
        'doc-demo-101',
        'correction_required_demo',
        'abc',
        DEMO_ACTOR,
      );
      assert.deepEqual(shortReason, { ok: false, error: 'reason_too_short' });

      const longReason = applyDocumentReviewAction(
        EMPTY_WORKFLOW_OVERLAY,
        MOCK_ADMIN_APPLICATIONS,
        DEMO_ADMIN_ASSIGNMENT_SCOPE,
        'app-demo-001',
        'doc-demo-101',
        'correction_required_demo',
        'x'.repeat(MAX_WORKFLOW_REASON_LENGTH + 1),
        DEMO_ACTOR,
      );
      assert.deepEqual(longReason, { ok: false, error: 'reason_too_long' });

      const first = applyDocumentReviewAction(
        EMPTY_WORKFLOW_OVERLAY,
        MOCK_ADMIN_APPLICATIONS,
        DEMO_ADMIN_ASSIGNMENT_SCOPE,
        'app-demo-001',
        'doc-demo-101',
        'correction_required_demo',
        '  Document scan is cropped at bottom corner.  ',
        DEMO_ACTOR,
        '2026-03-24T09:00:00.000Z',
      );
      assert.equal(first.ok, true);
      if (!first.ok) return;
      assert.equal(first.entry.reason, 'Document scan is cropped at bottom corner.');

      // Subsequent accept appends newest first
      const second = applyDocumentReviewAction(
        first.nextOverlay,
        MOCK_ADMIN_APPLICATIONS,
        DEMO_ADMIN_ASSIGNMENT_SCOPE,
        'app-demo-001',
        'doc-demo-101',
        'accepted_demo',
        '',
        DEMO_ACTOR,
        '2026-03-24T11:00:00.000Z',
      );
      assert.equal(second.ok, true);
      if (!second.ok) return;
      assert.equal(second.nextOverlay.documentHistory.length, 2);
      assert.equal(second.nextOverlay.documentHistory[0]?.decision, 'accepted_demo');
      assert.equal(second.nextOverlay.documentHistory[1]?.decision, 'correction_required_demo');
    });

    it('blocks unknown documents and out-of-scope or unknown applications', () => {
      const wrongDoc = applyDocumentReviewAction(
        EMPTY_WORKFLOW_OVERLAY,
        MOCK_ADMIN_APPLICATIONS,
        DEMO_ADMIN_ASSIGNMENT_SCOPE,
        'app-demo-001',
        'doc-demo-201', // belongs to app-demo-002, not app-demo-001
        'accepted_demo',
        '',
        DEMO_ACTOR,
      );
      assert.deepEqual(wrongDoc, { ok: false, error: 'document_not_found' });

      const outOfScope = applyDocumentReviewAction(
        EMPTY_WORKFLOW_OVERLAY,
        MOCK_ADMIN_APPLICATIONS,
        DEMO_ADMIN_ASSIGNMENT_SCOPE,
        'app-demo-out-001',
        'doc-demo-101',
        'accepted_demo',
        '',
        DEMO_ACTOR,
      );
      assert.deepEqual(outOfScope, { ok: false, error: 'unauthorized_application' });

      const unknownApp = applyDocumentReviewAction(
        EMPTY_WORKFLOW_OVERLAY,
        MOCK_ADMIN_APPLICATIONS,
        DEMO_ADMIN_ASSIGNMENT_SCOPE,
        'does-not-exist',
        'doc-demo-101',
        'accepted_demo',
        '',
        DEMO_ACTOR,
      );
      assert.deepEqual(unknownApp, { ok: false, error: 'unauthorized_application' });
    });
  });

  describe('Additional Document Request Workflow', () => {
    it('validates required fields and creates isolated request history without mutating mocks', () => {
      const missingName = createAdditionalDocumentRequest(
        EMPTY_WORKFLOW_OVERLAY,
        MOCK_ADMIN_APPLICATIONS,
        DEMO_ADMIN_ASSIGNMENT_SCOPE,
        'app-demo-003',
        '   ',
        'Please provide updated utility bill.',
        DEMO_ACTOR,
      );
      assert.deepEqual(missingName, { ok: false, error: 'doc_name_empty' });

      const missingInstruction = createAdditionalDocumentRequest(
        EMPTY_WORKFLOW_OVERLAY,
        MOCK_ADMIN_APPLICATIONS,
        DEMO_ADMIN_ASSIGNMENT_SCOPE,
        'app-demo-003',
        'Residence Proof',
        '   ',
        DEMO_ACTOR,
      );
      assert.deepEqual(missingInstruction, { ok: false, error: 'instruction_empty' });

      const valid = createAdditionalDocumentRequest(
        EMPTY_WORKFLOW_OVERLAY,
        MOCK_ADMIN_APPLICATIONS,
        DEMO_ADMIN_ASSIGNMENT_SCOPE,
        'app-demo-003',
        '  Updated Residence Certificate  ',
        '  Please upload a clear scan showing current New Delhi address.  ',
        DEMO_ACTOR,
        '2026-03-24T12:00:00.000Z',
      );
      assert.equal(valid.ok, true);
      if (!valid.ok) return;
      assert.equal(valid.request.applicationId, 'app-demo-003');
      assert.equal(valid.request.documentName, 'Updated Residence Certificate');
      assert.equal(valid.request.status, 'requested_demo');
      assert.equal(valid.nextOverlay.additionalDocRequests.length, 1);
      assert.equal(valid.nextOverlay.addedTimelineEvents.length, 1);

      // Out-of-scope blocked
      const outScope = createAdditionalDocumentRequest(
        EMPTY_WORKFLOW_OVERLAY,
        MOCK_ADMIN_APPLICATIONS,
        DEMO_ADMIN_ASSIGNMENT_SCOPE,
        'app-demo-out-002',
        'ID Proof',
        'Please upload clear scan.',
        DEMO_ACTOR,
      );
      assert.deepEqual(outScope, { ok: false, error: 'unauthorized_application' });
    });
  });

  describe('Controlled Application Status Workflow', () => {
    it('enforces explicit allowed transitions and rejects invalid or terminal transitions', () => {
      assert.deepEqual(getAllowedStatusTransitions('submitted'), ['under_review']);
      assert.equal(isStatusTransitionAllowed('submitted', 'approved'), false);
      assert.equal(isStatusTransitionAllowed('under_review', 'approved'), true);
      assert.equal(getAllowedStatusTransitions('approved').length, 0);
      assert.equal(getAllowedStatusTransitions('rejected').length, 0);

      // Invalid jump: submitted -> approved must fail
      const invalidJump = applyApplicationStatusTransition(
        EMPTY_WORKFLOW_OVERLAY,
        MOCK_ADMIN_APPLICATIONS,
        DEMO_ADMIN_ASSIGNMENT_SCOPE,
        'app-demo-001', // status: submitted
        'approved',
        '',
        DEMO_ACTOR,
      );
      assert.deepEqual(invalidJump, { ok: false, error: 'invalid_transition' });

      // Terminal status: app-demo-006 is already approved
      const fromTerminal = applyApplicationStatusTransition(
        EMPTY_WORKFLOW_OVERLAY,
        MOCK_ADMIN_APPLICATIONS,
        DEMO_ADMIN_ASSIGNMENT_SCOPE,
        'app-demo-006',
        'under_review',
        '',
        DEMO_ACTOR,
      );
      assert.deepEqual(fromTerminal, { ok: false, error: 'invalid_transition' });
    });

    it('requires a meaningful reason for rejection, records actor & timestamp, and leaves mock immutable', () => {
      const noReason = applyApplicationStatusTransition(
        EMPTY_WORKFLOW_OVERLAY,
        MOCK_ADMIN_APPLICATIONS,
        DEMO_ADMIN_ASSIGNMENT_SCOPE,
        'app-demo-003', // under_review
        'rejected',
        '   ',
        DEMO_ACTOR,
      );
      assert.deepEqual(noReason, { ok: false, error: 'reason_empty' });

      const validReject = applyApplicationStatusTransition(
        EMPTY_WORKFLOW_OVERLAY,
        MOCK_ADMIN_APPLICATIONS,
        DEMO_ADMIN_ASSIGNMENT_SCOPE,
        'app-demo-003',
        'rejected',
        'Demo rejection: supporting record incomplete after review.',
        DEMO_ACTOR,
        '2026-03-24T13:30:00.000Z',
      );
      assert.equal(validReject.ok, true);
      if (!validReject.ok) return;

      assert.equal(validReject.nextOverlay.currentStatus, 'rejected');
      assert.equal(validReject.entry.fromStatus, 'under_review');
      assert.equal(validReject.entry.toStatus, 'rejected');
      assert.equal(validReject.entry.actorLabel, DEMO_ACTOR);
      assert.equal(validReject.entry.timestamp, '2026-03-24T13:30:00.000Z');
      assert.equal(validReject.nextOverlay.statusHistory.length, 1);
      assert.equal(validReject.nextOverlay.addedTimelineEvents.length, 1);

      // Shared mock array must remain untouched
      const originalApp = MOCK_ADMIN_APPLICATIONS.find((a) => a.id === 'app-demo-003');
      assert.equal(originalApp?.status, 'under_review');

      // Out-of-scope application transition must be rejected
      const unauthorized = applyApplicationStatusTransition(
        EMPTY_WORKFLOW_OVERLAY,
        MOCK_ADMIN_APPLICATIONS,
        DEMO_ADMIN_ASSIGNMENT_SCOPE,
        'app-demo-out-001',
        'under_review',
        '',
        DEMO_ACTOR,
      );
      assert.deepEqual(unauthorized, { ok: false, error: 'unauthorized_application' });
    });
  });
});
