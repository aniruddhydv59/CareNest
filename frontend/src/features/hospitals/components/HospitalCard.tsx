import { Link } from 'react-router';
import { ArrowRight, Heart, MapPin, Phone, ShieldCheck, Trash2 } from 'lucide-react';
import { Badge, Button, Card, CardFooter, CardHeader, CardTitle } from '@/components';
import { useLanguage } from '@/context';
import { HOSPITAL_COPY } from '../data/hospitalCopy';
import type { Hospital, HospitalLocationReference } from '../data/hospitalModel';
import { isVerifiedHospital } from '../data/hospitalValidation';

export interface HospitalCardProps {
  readonly hospital: Hospital;
  readonly isSaved?: boolean;
  readonly onTogglePreferred?: (hospitalId: string) => void;
  readonly preferredActionMode?: 'toggle' | 'remove';
  readonly detailsPathPrefix?: string;
  readonly locationReference?: readonly HospitalLocationReference[];
}

/**
 * Reusable responsive Hospital listing card (Phase 4.2 + Phase 4.4 preferred action).
 * Renders ONLY verified fields genuinely present on the hospital record.
 * Never invents ratings, reviews, images, phone numbers, coordinates, or insurer-network/cashless claims.
 * Save/remove controls appear ONLY for genuinely verified hospital records.
 */
export function HospitalCard({
  hospital,
  isSaved = false,
  onTogglePreferred,
  preferredActionMode = 'toggle',
  detailsPathPrefix = '/hospitals',
  locationReference,
}: HospitalCardProps) {
  const { language } = useLanguage();
  const copy = HOSPITAL_COPY[language];
  const pref = copy.preferred;
  const genuinelyVerified = isVerifiedHospital(hospital, locationReference);
  const contactPhone = hospital.phone?.trim();

  return (
    <Card as="article" padding="md" className="flex flex-col justify-between gap-4">
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          {genuinelyVerified && (
            <Badge variant="success" size="sm" icon={<ShieldCheck className="h-3.5 w-3.5" />}>
              {copy.verificationStatuses.verified}
            </Badge>
          )}
          <span className="font-mono text-xs font-medium text-ink-muted tabular-nums">
            {copy.card.pinLabel}: {hospital.pinCode}
          </span>
        </div>

        <CardHeader>
          <CardTitle as="h2" className="text-base font-semibold text-ink-primary">
            {hospital.name}
          </CardTitle>
        </CardHeader>

        <dl className="space-y-2 text-sm text-ink-secondary">
          <div className="flex items-start gap-2">
            <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-brand-700" aria-hidden="true" />
            <div>
              <p className="leading-relaxed text-ink-primary">{hospital.address}</p>
              <p className="text-xs text-ink-muted">
                {hospital.district}, {hospital.state} —{' '}
                <span className="font-mono tabular-nums">{hospital.pinCode}</span>
              </p>
            </div>
          </div>

          {contactPhone && (
            <div className="flex items-center gap-2 text-xs text-ink-secondary">
              <Phone className="h-3.5 w-3.5 shrink-0 text-brand-700" aria-hidden="true" />
              <dt className="sr-only">{copy.card.phoneLabel}</dt>
              <dd className="font-mono tabular-nums">{contactPhone}</dd>
            </div>
          )}
        </dl>
      </div>

      <CardFooter className="flex flex-col gap-2 border-t border-border-subtle pt-3">
        <Link
          to={`${detailsPathPrefix}/${encodeURIComponent(hospital.id)}`}
          className="inline-flex min-h-11 w-full items-center justify-between rounded-lg border border-border-strong bg-surface-card px-3.5 text-sm font-medium text-ink-primary transition-colors duration-150 hover:bg-surface-subtle"
        >
          <span>{copy.card.viewDetailsButton}</span>
          <ArrowRight className="h-4 w-4 text-brand-700" aria-hidden="true" />
        </Link>

        {genuinelyVerified && onTogglePreferred && (
          preferredActionMode === 'remove' ? (
            <Button
              type="button"
              variant="outline"
              fullWidth
              onClick={() => onTogglePreferred(hospital.id)}
              aria-label={pref.removeAriaLabel(hospital.name)}
              leftIcon={<Trash2 className="h-4 w-4 text-status-danger-text" />}
            >
              {pref.removeButton}
            </Button>
          ) : (
            <Button
              type="button"
              variant={isSaved ? 'secondary' : 'outline'}
              fullWidth
              aria-pressed={isSaved}
              aria-label={
                isSaved ? pref.removeAriaLabel(hospital.name) : pref.saveAriaLabel(hospital.name)
              }
              onClick={() => onTogglePreferred(hospital.id)}
              leftIcon={
                <Heart
                  className={isSaved ? 'h-4 w-4 fill-current' : 'h-4 w-4'}
                  aria-hidden="true"
                />
              }
            >
              {isSaved ? pref.savedButton : pref.saveButton}
            </Button>
          )
        )}
      </CardFooter>
    </Card>
  );
}
