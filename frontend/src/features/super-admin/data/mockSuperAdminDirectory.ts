import { DEMO_ADMIN_ASSIGNMENT_SCOPE } from '../../admin/data/mockAdminApplications';
import type { DemoAdminDirectoryRecord } from './superAdminModel';

/**
 * Single consistent fictional Admin directory dataset for Phase 5.5 Super Admin operations.
 * Reuses `DEMO_ADMIN_ASSIGNMENT_SCOPE` for ADM-DL-01 to guarantee zero conflicting assignment data.
 * Uses RFC 2606 `.invalid` demo emails and fictional placeholders — zero real PII or credentials.
 */
export const MOCK_SUPER_ADMIN_DIRECTORY: readonly DemoAdminDirectoryRecord[] = [
  {
    id: 'adm-demo-dl-01',
    adminCode: DEMO_ADMIN_ASSIGNMENT_SCOPE.adminId,
    displayName: 'Demo Admin — New Delhi Desk',
    demoEmail: 'adm-dl-01@demo.carenest.invalid',
    demoContactNumber: '+91 90000 00001 (Demo)',
    status: 'active',
    assignedState: DEMO_ADMIN_ASSIGNMENT_SCOPE.assignedState,
    assignedDistrict: DEMO_ADMIN_ASSIGNMENT_SCOPE.assignedDistrict,
    assignedSchemeIds: DEMO_ADMIN_ASSIGNMENT_SCOPE.assignedSchemeIds,
    assignedSchemeLabels: DEMO_ADMIN_ASSIGNMENT_SCOPE.assignedSchemeLabels,
    createdAt: '2026-01-12T09:00:00.000Z',
    lastActivityAt: '2026-03-22T10:15:00.000Z',
    isDemoRecord: true,
  },
  {
    id: 'adm-demo-mh-01',
    adminCode: 'ADM-MH-01',
    displayName: 'Demo Admin — Pune Desk',
    demoEmail: 'adm-mh-01@demo.carenest.invalid',
    demoContactNumber: '+91 90000 00002 (Demo)',
    status: 'active',
    assignedState: 'Maharashtra',
    assignedDistrict: 'Pune',
    assignedSchemeIds: ['CN-DEMO-SCH-01'],
    assignedSchemeLabels: {
      'CN-DEMO-SCH-01': {
        en: 'CareNest Demo Family Health Support',
        hi: 'CareNest डेमो परिवार स्वास्थ्य सहायता',
      },
    },
    createdAt: '2026-01-18T11:30:00.000Z',
    lastActivityAt: '2026-03-21T16:20:00.000Z',
    isDemoRecord: true,
  },
  {
    id: 'adm-demo-rj-01',
    adminCode: 'ADM-RJ-01',
    displayName: 'Demo Admin — Jaipur Desk',
    demoEmail: 'adm-rj-01@demo.carenest.invalid',
    demoContactNumber: '+91 90000 00003 (Demo)',
    status: 'active',
    assignedState: 'Rajasthan',
    assignedDistrict: 'Jaipur',
    assignedSchemeIds: ['CN-DEMO-SCH-99'],
    assignedSchemeLabels: {
      'CN-DEMO-SCH-99': {
        en: 'CareNest Demo Regional Assistance',
        hi: 'CareNest डेमो क्षेत्रीय सहायता',
      },
    },
    createdAt: '2026-02-02T08:45:00.000Z',
    lastActivityAt: '2026-03-20T14:05:00.000Z',
    isDemoRecord: true,
  },
  {
    id: 'adm-demo-ka-01',
    adminCode: 'ADM-KA-01',
    displayName: 'Demo Admin — Bengaluru Desk',
    demoEmail: 'adm-ka-01@demo.carenest.invalid',
    demoContactNumber: '+91 90000 00004 (Demo)',
    status: 'active',
    assignedState: 'Karnataka',
    assignedDistrict: 'Bengaluru Urban',
    assignedSchemeIds: ['CN-DEMO-SCH-02'],
    assignedSchemeLabels: {
      'CN-DEMO-SCH-02': {
        en: 'CareNest Demo Maternal Care Assistance',
        hi: 'CareNest डेमो मातृत्व देखभाल सहायता',
      },
    },
    createdAt: '2026-02-10T10:15:00.000Z',
    lastActivityAt: '2026-03-19T11:50:00.000Z',
    isDemoRecord: true,
  },
  {
    id: 'adm-demo-up-01',
    adminCode: 'ADM-UP-01',
    displayName: 'Demo Admin — Lucknow Desk',
    demoEmail: 'adm-up-01@demo.carenest.invalid',
    demoContactNumber: '+91 90000 00005 (Demo)',
    status: 'inactive',
    assignedState: 'Uttar Pradesh',
    assignedDistrict: 'Lucknow',
    assignedSchemeIds: ['CN-DEMO-SCH-01'],
    assignedSchemeLabels: {
      'CN-DEMO-SCH-01': {
        en: 'CareNest Demo Family Health Support',
        hi: 'CareNest डेमो परिवार स्वास्थ्य सहायता',
      },
    },
    createdAt: '2026-01-25T13:00:00.000Z',
    lastActivityAt: '2026-02-28T17:10:00.000Z',
    isDemoRecord: true,
  },
  {
    id: 'adm-demo-tn-01',
    adminCode: 'ADM-TN-01',
    displayName: 'Demo Admin — Chennai Desk',
    demoEmail: 'adm-tn-01@demo.carenest.invalid',
    // demoContactNumber and lastActivityAt intentionally omitted to demonstrate honest unavailable fallbacks.
    status: 'inactive',
    assignedState: 'Tamil Nadu',
    assignedDistrict: 'Chennai',
    assignedSchemeIds: ['CN-DEMO-SCH-02'],
    assignedSchemeLabels: {
      'CN-DEMO-SCH-02': {
        en: 'CareNest Demo Maternal Care Assistance',
        hi: 'CareNest डेमो मातृत्व देखभाल सहायता',
      },
    },
    createdAt: '2026-02-20T09:30:00.000Z',
    isDemoRecord: true,
  },
] as const;
