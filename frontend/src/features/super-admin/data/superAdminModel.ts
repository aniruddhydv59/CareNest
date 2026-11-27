import type { BilingualLabel } from '../../admin/data/adminDashboardModel';

export type DemoAdminAccountStatus = 'active' | 'inactive';

export interface DemoAdminDirectoryRecord {
  readonly id: string;
  readonly adminCode: string;
  readonly displayName: string;
  readonly demoEmail: string;
  readonly demoContactNumber?: string;
  readonly status: DemoAdminAccountStatus;
  readonly assignedState: string;
  readonly assignedDistrict: string;
  readonly assignedSchemeIds: readonly string[];
  readonly assignedSchemeLabels: Readonly<Record<string, BilingualLabel>>;
  readonly createdAt: string;
  readonly lastActivityAt?: string;
  readonly isDemoRecord: true;
}
