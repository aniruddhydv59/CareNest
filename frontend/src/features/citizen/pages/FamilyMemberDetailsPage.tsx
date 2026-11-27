import { useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router';
import { ArrowLeft, Edit3, Trash2 } from 'lucide-react';
import { ROUTES } from '@/app/config/routes';
import {
  Alert,
  Avatar,
  Badge,
  Breadcrumb,
  Button,
  Card,
  ErrorState,
  Modal,
  Section,
} from '@/components';
import { useLanguage } from '@/context';
import { maskIndianMobile } from '@/features/authentication';
import { useDocumentTitle } from '@/hooks';
import { useCitizenDemoStore } from '../data/citizenDemoState';
import { PROFILE_FAMILY_COPY } from '../data/citizenProfileFamilyCopy';

/**
 * Module C6 — Family Member Details ("/dashboard/family/:memberId").
 * Displays member details, Edit link, and accessible Modal confirmation before removal.
 */
export function FamilyMemberDetailsPage() {
  const { memberId = '' } = useParams();
  const { language } = useLanguage();
  const copy = PROFILE_FAMILY_COPY[language];
  const detailsCopy = copy.familyDetails;
  const { getFamilyMemberById, removeFamilyMember } = useCitizenDemoStore();
  const navigate = useNavigate();
  const location = useLocation();

  const member = getFamilyMemberById(memberId);
  const [removeModalOpen, setRemoveModalOpen] = useState(false);

  useDocumentTitle(member ? member.fullName : detailsCopy.notFoundTitle);

  const wasUpdated =
    Boolean(location.state) &&
    typeof location.state === 'object' &&
    (location.state as Record<string, unknown>).memberUpdated === true;

  if (!member) {
    return (
      <div className="space-y-6">
        <Breadcrumb
          items={[
            { label: copy.common.dashboard, to: ROUTES.citizen.dashboard },
            { label: copy.family.heading, to: '/dashboard/family' },
            { label: detailsCopy.notFoundTitle },
          ]}
        />
        <h1 className="sr-only">{detailsCopy.notFoundTitle}</h1>
        <ErrorState
          title={detailsCopy.notFoundTitle}
          description={detailsCopy.notFoundDescription}
          details={`memberId: ${memberId || '(empty)'}`}
        />
        <div>
          <Link
            to="/dashboard/family"
            className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-brand-700 px-4 text-sm font-medium text-ink-inverse hover:bg-brand-800"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>{detailsCopy.backToFamily}</span>
          </Link>
        </div>
      </div>
    );
  }

  function handleConfirmRemove(): void {
    if (!member) {
      return;
    }
    setRemoveModalOpen(false);
    removeFamilyMember(member.id);
    void navigate('/dashboard/family', { state: { memberRemoved: true } });
  }

  return (
    <div className="space-y-6">
      <Breadcrumb
        items={[
          { label: copy.common.dashboard, to: ROUTES.citizen.dashboard },
          { label: copy.family.heading, to: '/dashboard/family' },
          { label: member.fullName },
        ]}
      />

      <Section
        eyebrow={detailsCopy.eyebrow}
        title={member.fullName}
        headingLevel="h1"
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Link
              to={`/dashboard/family/${member.id}/edit`}
              className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-brand-700 px-4 text-sm font-medium text-ink-inverse transition-colors duration-150 hover:bg-brand-800"
            >
              <Edit3 className="h-4 w-4" aria-hidden="true" />
              <span>{detailsCopy.editButton}</span>
            </Link>
            <Button
              variant="danger"
              leftIcon={<Trash2 className="h-4 w-4" />}
              onClick={() => setRemoveModalOpen(true)}
            >
              {detailsCopy.removeButton}
            </Button>
          </div>
        }
        surface="card"
        spacing="lg"
      >
        <div className="flex flex-wrap items-center gap-3">
          <Avatar name={member.fullName} size="md" />
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="secondary">
              {copy.common.relationshipLabels[member.relationship]}
            </Badge>
            <Badge variant="info">{copy.common.demoBadge}</Badge>
            <Badge variant="neutral">{copy.common.unverifiedBadge}</Badge>
          </div>
        </div>
      </Section>

      {wasUpdated && (
        <Alert variant="success" role="status" title={copy.family.savedBannerTitle}>
          {copy.family.savedBannerBody}
        </Alert>
      )}

      <Alert variant="info" title={detailsCopy.demoNoticeTitle}>
        {detailsCopy.demoNoticeBody}
      </Alert>

      <Card padding="md" className="space-y-4 border-border-strong border-t-4 border-t-brand-700">
        <h2 className="border-b border-border-subtle pb-3 text-base font-semibold text-ink-primary">
          {detailsCopy.infoHeading}
        </h2>
        <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="rounded-lg border border-border-subtle bg-surface-subtle p-3.5">
            <dt className="text-xs font-medium text-ink-muted">{detailsCopy.relationshipLabel}</dt>
            <dd className="mt-1 text-sm font-medium text-ink-primary">
              {copy.common.relationshipLabels[member.relationship]}
            </dd>
          </div>
          <div className="rounded-lg border border-border-subtle bg-surface-subtle p-3.5">
            <dt className="text-xs font-medium text-ink-muted">{detailsCopy.dobLabel}</dt>
            <dd className="mt-1 font-mono text-sm font-medium text-ink-primary tabular-nums">
              {member.dateOfBirth}
            </dd>
          </div>
          <div className="rounded-lg border border-border-subtle bg-surface-subtle p-3.5">
            <dt className="text-xs font-medium text-ink-muted">{detailsCopy.genderLabel}</dt>
            <dd className="mt-1 text-sm font-medium text-ink-primary">
              {copy.common.genderLabels[member.gender]}
            </dd>
          </div>
          <div className="rounded-lg border border-border-subtle bg-surface-subtle p-3.5">
            <dt className="text-xs font-medium text-ink-muted">{detailsCopy.mobileLabel}</dt>
            <dd className="mt-1 font-mono text-sm font-medium text-ink-primary tabular-nums">
              {member.mobileNumber
                ? maskIndianMobile(member.mobileNumber)
                : copy.common.notProvided}
            </dd>
          </div>
          <div className="rounded-lg border border-border-subtle bg-surface-subtle p-3.5 sm:col-span-2">
            <dt className="text-xs font-medium text-ink-muted">{detailsCopy.emailLabel}</dt>
            <dd className="mt-1 text-sm font-medium text-ink-primary break-words">
              {member.email || copy.common.notProvided}
            </dd>
          </div>
        </dl>

        <div className="pt-2">
          <Link
            to="/dashboard/family"
            className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-border-strong bg-surface-card px-4 text-sm font-medium text-ink-primary hover:bg-surface-subtle"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>{detailsCopy.backToFamily}</span>
          </Link>
        </div>
      </Card>

      <Modal
        isOpen={removeModalOpen}
        onClose={() => setRemoveModalOpen(false)}
        title={detailsCopy.modalTitle}
        description={detailsCopy.modalDescription(member.fullName)}
        size="sm"
        footer={
          <>
            <Button variant="outline" onClick={() => setRemoveModalOpen(false)}>
              {detailsCopy.modalCancelButton}
            </Button>
            <Button variant="danger" onClick={handleConfirmRemove}>
              {detailsCopy.modalConfirmButton}
            </Button>
          </>
        }
      >
        <p className="text-sm leading-relaxed text-ink-secondary">{detailsCopy.modalBody}</p>
      </Modal>
    </div>
  );
}
