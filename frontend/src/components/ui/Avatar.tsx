import { useState } from 'react';
import { cn } from '@/utils';

export type AvatarSize = 'sm' | 'md' | 'lg' | 'xl';
export type AvatarTone = 'brand' | 'secondary' | 'neutral';
export type AvatarStatus = 'verified' | 'pending' | 'offline';

export interface AvatarProps {
  readonly name: string;
  readonly src?: string;
  readonly alt?: string;
  readonly size?: AvatarSize;
  readonly tone?: AvatarTone;
  readonly status?: AvatarStatus;
  readonly className?: string;
}

const SIZE_CLASSES: Record<AvatarSize, string> = {
  sm: 'h-8 w-8 text-xs',
  md: 'h-10 w-10 text-sm',
  lg: 'h-12 w-12 text-base',
  xl: 'h-16 w-16 text-lg',
};

const TONE_CLASSES: Record<AvatarTone, string> = {
  brand: 'border-brand-200 bg-brand-100 text-brand-900',
  secondary: 'border-secondary-200 bg-secondary-100 text-secondary-900',
  neutral: 'border-border-strong bg-surface-subtle text-ink-primary',
};

const STATUS_DOT_CLASSES: Record<AvatarStatus, string> = {
  verified: 'bg-status-success-accent',
  pending: 'bg-status-warning-accent',
  offline: 'bg-ink-muted',
};

const STATUS_LABELS: Record<AvatarStatus, string> = {
  verified: 'Verified profile',
  pending: 'Verification pending',
  offline: 'Inactive',
};

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  const first = parts[0];
  if (!first) {
    return '?';
  }
  if (parts.length === 1) {
    return first.slice(0, 2).toUpperCase();
  }
  const last = parts[parts.length - 1];
  const secondChar = last?.[0] ?? '';
  return `${first[0] ?? ''}${secondChar}`.toUpperCase();
}

/**
 * Identity avatar rendering image with deterministic initials fallback and optional accessible status marker.
 */
export function Avatar({
  name,
  src,
  alt,
  size = 'md',
  tone = 'brand',
  status,
  className,
}: AvatarProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const showImage = Boolean(src && failedSrc !== src);

  return (
    <span className={cn('relative inline-flex shrink-0', className)}>
      <span
        className={cn(
          'inline-flex items-center justify-center overflow-hidden rounded-full border font-semibold select-none',
          SIZE_CLASSES[size],
          TONE_CLASSES[tone],
        )}
      >
        {showImage && src ? (
          <img
            src={src}
            alt={alt ?? name}
            onError={() => setFailedSrc(src)}
            className="h-full w-full object-cover"
          />
        ) : (
          <span aria-hidden="true">{getInitials(name)}</span>
        )}
        {!showImage && <span className="sr-only">{alt ?? name}</span>}
      </span>

      {status && (
        <span
          className={cn(
            'absolute right-0 bottom-0 h-3 w-3 rounded-full border-2 border-surface-card',
            STATUS_DOT_CLASSES[status],
          )}
        >
          <span className="sr-only">{STATUS_LABELS[status]}</span>
        </span>
      )}
    </span>
  );
}
