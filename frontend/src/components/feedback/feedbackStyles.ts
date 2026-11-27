import { AlertCircle, AlertTriangle, CheckCircle2, Info, type LucideIcon } from 'lucide-react';

export type FeedbackVariant = 'info' | 'success' | 'warning' | 'danger';

export interface FeedbackVariantConfig {
  readonly containerClass: string;
  readonly iconClass: string;
  readonly Icon: LucideIcon;
}

export const FEEDBACK_VARIANTS: Record<FeedbackVariant, FeedbackVariantConfig> = {
  info: {
    containerClass: 'border-status-info-border bg-status-info-bg text-status-info-text',
    iconClass: 'text-status-info-accent',
    Icon: Info,
  },
  success: {
    containerClass:
      'border-status-success-border bg-status-success-bg text-status-success-text',
    iconClass: 'text-status-success-accent',
    Icon: CheckCircle2,
  },
  warning: {
    containerClass:
      'border-status-warning-border bg-status-warning-bg text-status-warning-text',
    iconClass: 'text-status-warning-accent',
    Icon: AlertTriangle,
  },
  danger: {
    containerClass: 'border-status-danger-border bg-status-danger-bg text-status-danger-text',
    iconClass: 'text-status-danger-accent',
    Icon: AlertCircle,
  },
};
