import { cn } from '@/utils';

export interface BrandMarkProps {
  readonly className?: string;
}

/**
 * Swasth Bharat Yojna (SBY) circular emblem logo.
 * Independent healthcare platform mark — contains no government insignia.
 */
export function BrandMark({ className }: BrandMarkProps) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        'inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full border border-brand-800/30 bg-white shadow-xs',
        className,
      )}
    >
      <img
        src="/icons/sby-logo.svg"
        alt=""
        width={40}
        height={40}
        className="h-full w-full object-contain"
      />
    </span>
  );
}
