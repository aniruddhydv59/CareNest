import { useMemo, useState } from 'react';
import { Link } from 'react-router';
import {
  AlertTriangle,
  ExternalLink,
  Layers,
  Lock,
  MapPin,
  Plus,
  Trash2,
} from 'lucide-react';
import { Alert, Badge, Button, Card, Modal, Section, Select } from '@/components';
import type { SelectOption } from '@/components';
import { useLanguage } from '@/context';
import { useSuperAdminDemoStore } from '../context/superAdminDemoStoreContext';
import { SUPER_ADMIN_ASSIGNMENT_COPY } from '../data/superAdminAssignmentCopy';
import type {
  ApprovedAssignableScheme,
  AssignmentConflictDetail,
} from '../data/superAdminAssignmentModel';
import {
  computePlatformAssignmentOverview,
  getApprovedAssignableSchemes,
  getApprovedStatesAndDistricts,
  resolveSingleAdminAssignment,
} from '../data/superAdminAssignmentUtils';
import { SUPER_ADMIN_COPY } from '../data/superAdminCopy';
import type { DemoAdminDirectoryRecord } from '../data/superAdminModel';

export interface AdminAssignmentManagerProps {
  readonly adminId: string;
  readonly admins?: readonly DemoAdminDirectoryRecord[];
  readonly availableSchemes?: readonly ApprovedAssignableScheme[];
  readonly showOverviewLink?: boolean;
}

type PendingRemoval =
  | { readonly kind: 'district'; readonly code: string; readonly label: string }
  | { readonly kind: 'scheme'; readonly id: string; readonly label: string };

type PendingConflictAction =
  | {
      readonly kind: 'district';
      readonly stateCode: string;
      readonly districtCode: string;
      readonly label: string;
      readonly conflicts: readonly AssignmentConflictDetail[];
    }
  | {
      readonly kind: 'scheme';
      readonly schemeId: string;
      readonly label: string;
      readonly conflicts: readonly AssignmentConflictDetail[];
    };

/**
 * Reusable Phase 5.6 District & Scheme Assignment Editor for a single Admin.
 * Enforces Active-only eligibility, State -> District hierarchy, owner-approved Scheme selection,
 * removal confirmation, and explicit conflict resolution without silent overwrites.
 */
export function AdminAssignmentManager({
  adminId,
  admins = [],
  availableSchemes,
  showOverviewLink = false,
}: AdminAssignmentManagerProps) {
  const { language } = useLanguage();
  const copy = SUPER_ADMIN_ASSIGNMENT_COPY[language];
  const superAdminCopy = SUPER_ADMIN_COPY[language];
  const {
    statusOverrides,
    assignmentOverrides,
    addAdminDistrict,
    removeAdminDistrict,
    addAdminScheme,
    removeAdminScheme,
  } = useSuperAdminDemoStore();

  const statesHierarchy = useMemo(() => getApprovedStatesAndDistricts(), []);
  const approvedSchemes = useMemo(
    () => availableSchemes ?? getApprovedAssignableSchemes(admins),
    [availableSchemes, admins],
  );

  const assignment = useMemo(
    () => resolveSingleAdminAssignment(admins, statusOverrides, assignmentOverrides, adminId),
    [admins, statusOverrides, assignmentOverrides, adminId],
  );

  const overview = useMemo(
    () => computePlatformAssignmentOverview(admins, statusOverrides, assignmentOverrides),
    [admins, statusOverrides, assignmentOverrides],
  );

  const conflictKeys = useMemo(
    () =>
      new Set(
        overview.responsibilityMatrix
          .filter((row) => row.hasConflict)
          .map((row) => row.combinationKey),
      ),
    [overview.responsibilityMatrix],
  );

  const [selectedStateCode, setSelectedStateCode] = useState<string>('');
  const [selectedDistrictCode, setSelectedDistrictCode] = useState<string>('');
  const [selectedSchemeId, setSelectedSchemeId] = useState<string>('');
  const [pendingRemoval, setPendingRemoval] = useState<PendingRemoval | null>(null);
  const [pendingConflict, setPendingConflict] = useState<PendingConflictAction | null>(null);
  const [feedback, setFeedback] = useState<{
    readonly variant: 'success' | 'danger';
    readonly message: string;
  } | null>(null);

  const stateOptions: readonly SelectOption[] = useMemo(
    () => [
      { value: '', label: copy.selectStatePlaceholder },
      ...statesHierarchy.map((state) => ({
        value: state.code,
        label: language === 'hi' ? `${state.labelHi} (${state.labelEn})` : state.labelEn,
      })),
    ],
    [statesHierarchy, copy.selectStatePlaceholder, language],
  );

  const districtOptions: readonly SelectOption[] = useMemo(() => {
    const selectedState = statesHierarchy.find((s) => s.code === selectedStateCode);
    if (!selectedState) {
      return [{ value: '', label: copy.selectDistrictPlaceholder }];
    }
    return [
      { value: '', label: copy.selectDistrictPlaceholder },
      ...selectedState.districts.map((district) => ({
        value: district.code,
        label:
          language === 'hi'
            ? `${district.labelHi} (${district.labelEn})`
            : `${district.labelEn} (${district.code})`,
      })),
    ];
  }, [statesHierarchy, selectedStateCode, copy.selectDistrictPlaceholder, language]);

  const schemeOptions: readonly SelectOption[] = useMemo(
    () => [
      { value: '', label: copy.selectSchemePlaceholder },
      ...approvedSchemes.map((scheme) => ({
        value: scheme.schemeId,
        label: `${scheme.schemeId} — ${language === 'hi' ? scheme.labelHi : scheme.labelEn}`,
      })),
    ],
    [approvedSchemes, copy.selectSchemePlaceholder, language],
  );

  if (!assignment) {
    return null;
  }

  const isActive = assignment.status === 'active';

  function handleAddDistrict(): void {
    if (!assignment) return;
    setFeedback(null);

    const stateEntry = statesHierarchy.find((s) => s.code === selectedStateCode);
    const districtEntry = stateEntry?.districts.find((d) => d.code === selectedDistrictCode);
    const districtLabel = districtEntry
      ? language === 'hi'
        ? districtEntry.labelHi
        : districtEntry.labelEn
      : selectedDistrictCode;

    const result = addAdminDistrict({
      adminId: assignment.adminId,
      stateCode: selectedStateCode,
      districtCode: selectedDistrictCode,
    });

    if (result.ok) {
      setFeedback({
        variant: 'success',
        message: copy.districtAddedFeedback(districtLabel),
      });
      setSelectedDistrictCode('');
      return;
    }

    if (result.error === 'conflict_requires_confirmation') {
      setPendingConflict({
        kind: 'district',
        stateCode: selectedStateCode,
        districtCode: selectedDistrictCode,
        label: districtLabel,
        conflicts: result.conflicts,
      });
      return;
    }

    setFeedback({
      variant: 'danger',
      message: copy.validationErrors[result.error],
    });
  }

  function handleAddScheme(): void {
    if (!assignment) return;
    setFeedback(null);

    const schemeEntry = approvedSchemes.find((s) => s.schemeId === selectedSchemeId);
    const schemeLabel = schemeEntry
      ? `${schemeEntry.schemeId} — ${language === 'hi' ? schemeEntry.labelHi : schemeEntry.labelEn}`
      : selectedSchemeId;

    const result = addAdminScheme({
      adminId: assignment.adminId,
      schemeId: selectedSchemeId,
    });

    if (result.ok) {
      setFeedback({
        variant: 'success',
        message: copy.schemeAddedFeedback(schemeLabel),
      });
      setSelectedSchemeId('');
      return;
    }

    if (result.error === 'conflict_requires_confirmation') {
      setPendingConflict({
        kind: 'scheme',
        schemeId: selectedSchemeId,
        label: schemeLabel,
        conflicts: result.conflicts,
      });
      return;
    }

    setFeedback({
      variant: 'danger',
      message: copy.validationErrors[result.error],
    });
  }

  function handleConfirmOverlap(): void {
    if (!assignment || !pendingConflict) return;

    if (pendingConflict.kind === 'district') {
      const result = addAdminDistrict({
        adminId: assignment.adminId,
        stateCode: pendingConflict.stateCode,
        districtCode: pendingConflict.districtCode,
        allowOverlap: true,
      });
      if (result.ok) {
        setFeedback({
          variant: 'success',
          message: `${copy.districtAddedFeedback(pendingConflict.label)}${copy.overlapConfirmedSuffix}`,
        });
        setSelectedDistrictCode('');
      } else if (result.error !== 'conflict_requires_confirmation') {
        setFeedback({
          variant: 'danger',
          message: copy.validationErrors[result.error],
        });
      }
    } else {
      const result = addAdminScheme({
        adminId: assignment.adminId,
        schemeId: pendingConflict.schemeId,
        allowOverlap: true,
      });
      if (result.ok) {
        setFeedback({
          variant: 'success',
          message: `${copy.schemeAddedFeedback(pendingConflict.label)}${copy.overlapConfirmedSuffix}`,
        });
        setSelectedSchemeId('');
      } else if (result.error !== 'conflict_requires_confirmation') {
        setFeedback({
          variant: 'danger',
          message: copy.validationErrors[result.error],
        });
      }
    }

    setPendingConflict(null);
  }

  function handleConfirmRemoval(): void {
    if (!assignment || !pendingRemoval) return;

    if (pendingRemoval.kind === 'district') {
      const result = removeAdminDistrict({
        adminId: assignment.adminId,
        districtCode: pendingRemoval.code,
      });
      if (result.ok) {
        setFeedback({
          variant: 'success',
          message: copy.districtRemovedFeedback(pendingRemoval.label),
        });
      } else if (result.error !== 'conflict_requires_confirmation') {
        setFeedback({
          variant: 'danger',
          message: copy.validationErrors[result.error],
        });
      }
    } else {
      const result = removeAdminScheme({
        adminId: assignment.adminId,
        schemeId: pendingRemoval.id,
      });
      if (result.ok) {
        setFeedback({
          variant: 'success',
          message: copy.schemeRemovedFeedback(pendingRemoval.label),
        });
      } else if (result.error !== 'conflict_requires_confirmation') {
        setFeedback({
          variant: 'danger',
          message: copy.validationErrors[result.error],
        });
      }
    }

    setPendingRemoval(null);
  }

  return (
    <Section
      title={copy.sectionHeading}
      description={copy.sectionDescription}
      headingLevel="h2"
      surface="card"
      spacing="md"
    >
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs leading-relaxed text-ink-muted">{copy.scopeRuleNote}</p>
          {showOverviewLink && (
            <Link
              to="/super-admin/assignments"
              className="inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-lg border border-border-strong bg-surface-subtle px-3 py-1.5 text-xs font-semibold text-brand-800 hover:bg-brand-50"
            >
              <span>{copy.viewPlatformOverviewLink}</span>
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          )}
        </div>

        {!isActive && (
          <Alert variant="warning" title={copy.inactiveBannerTitle}>
            <span className="inline-flex items-center gap-1.5">
              <Lock className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{copy.inactiveBannerBody}</span>
            </span>
          </Alert>
        )}

        {feedback && (
          <div role="status" aria-live="polite">
            <Alert variant={feedback.variant}>{feedback.message}</Alert>
          </div>
        )}

        {/* Current Districts & Schemes */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {/* Assigned Districts Card */}
          <Card padding="md" className="space-y-4 border-border-strong border-t-4 border-t-brand-700">
            <div className="flex items-center justify-between gap-2">
              <h3 className="flex items-center gap-2 text-sm font-semibold text-ink-primary">
                <MapPin className="h-4 w-4 text-brand-700" aria-hidden="true" />
                <span>{copy.currentDistrictsHeading}</span>
              </h3>
              <Badge variant="neutral" size="sm">
                {assignment.districts.length}
              </Badge>
            </div>

            {assignment.districts.length === 0 ? (
              <p className="rounded-lg border border-dashed border-border-strong bg-surface-subtle p-3 text-xs text-ink-muted">
                {copy.noDistrictsAssigned}
              </p>
            ) : (
              <ul className="space-y-2">
                {assignment.districts.map((district) => {
                  const districtLabel =
                    language === 'hi'
                      ? `${district.districtLabelHi}, ${district.stateLabelHi}`
                      : `${district.districtLabelEn}, ${district.stateLabelEn}`;
                  return (
                    <li
                      key={district.districtCode}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border-default bg-surface-subtle px-3 py-2"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-ink-primary">{districtLabel}</p>
                        <p className="font-mono text-xs text-ink-muted">{district.districtCode}</p>
                      </div>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        disabled={!isActive}
                        onClick={() => {
                          setFeedback(null);
                          setPendingRemoval({
                            kind: 'district',
                            code: district.districtCode,
                            label: districtLabel,
                          });
                        }}
                        leftIcon={<Trash2 className="h-3.5 w-3.5" />}
                        aria-label={`${copy.removeDistrictButton} ${districtLabel}`}
                      >
                        {copy.removeDistrictButton}
                      </Button>
                    </li>
                  );
                })}
              </ul>
            )}

            {/* Add District Form */}
            <div className="space-y-3 border-t border-border-default pt-3">
              <p className="text-xs font-semibold uppercase tracking-wide text-ink-muted">
                {copy.addDistrictHeading}
              </p>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <Select
                  id={`assign-state-${assignment.adminId}`}
                  label={copy.selectStateLabel}
                  value={selectedStateCode}
                  disabled={!isActive}
                  onChange={(event) => {
                    setSelectedStateCode(event.target.value);
                    setSelectedDistrictCode('');
                    setFeedback(null);
                  }}
                  options={stateOptions}
                />
                <Select
                  id={`assign-district-${assignment.adminId}`}
                  label={copy.selectDistrictLabel}
                  value={selectedDistrictCode}
                  disabled={!isActive || !selectedStateCode}
                  onChange={(event) => {
                    setSelectedDistrictCode(event.target.value);
                    setFeedback(null);
                  }}
                  options={districtOptions}
                />
              </div>
              <Button
                type="button"
                variant="primary"
                size="sm"
                disabled={!isActive}
                onClick={handleAddDistrict}
                leftIcon={<Plus className="h-4 w-4" />}
              >
                {copy.addDistrictButton}
              </Button>
            </div>
          </Card>

          {/* Assigned Schemes Card */}
          <Card padding="md" className="space-y-4 border-border-strong border-t-4 border-t-brand-700">
            <div className="flex items-center justify-between gap-2">
              <h3 className="flex items-center gap-2 text-sm font-semibold text-ink-primary">
                <Layers className="h-4 w-4 text-brand-700" aria-hidden="true" />
                <span>{copy.currentSchemesHeading}</span>
              </h3>
              <Badge variant="neutral" size="sm">
                {assignment.schemes.length}
              </Badge>
            </div>

            {assignment.schemes.length === 0 ? (
              <p className="rounded-lg border border-dashed border-border-strong bg-surface-subtle p-3 text-xs text-ink-muted">
                {copy.noSchemesAssigned}
              </p>
            ) : (
              <ul className="space-y-2">
                {assignment.schemes.map((scheme) => {
                  const schemeLabel = language === 'hi' ? scheme.labelHi : scheme.labelEn;
                  return (
                    <li
                      key={scheme.schemeId}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border-default bg-surface-subtle px-3 py-2"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-ink-primary">{schemeLabel}</p>
                        <p className="font-mono text-xs text-ink-muted">{scheme.schemeId}</p>
                      </div>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        disabled={!isActive}
                        onClick={() => {
                          setFeedback(null);
                          setPendingRemoval({
                            kind: 'scheme',
                            id: scheme.schemeId,
                            label: `${scheme.schemeId} — ${schemeLabel}`,
                          });
                        }}
                        leftIcon={<Trash2 className="h-3.5 w-3.5" />}
                        aria-label={`${copy.removeSchemeButton} ${scheme.schemeId}`}
                      >
                        {copy.removeSchemeButton}
                      </Button>
                    </li>
                  );
                })}
              </ul>
            )}

            {/* Add Scheme Form */}
            <div className="space-y-3 border-t border-border-default pt-3">
              <p className="text-xs font-semibold uppercase tracking-wide text-ink-muted">
                {copy.addSchemeHeading}
              </p>
              <Select
                id={`assign-scheme-${assignment.adminId}`}
                label={copy.selectSchemeLabel}
                value={selectedSchemeId}
                disabled={!isActive}
                onChange={(event) => {
                  setSelectedSchemeId(event.target.value);
                  setFeedback(null);
                }}
                options={schemeOptions}
              />
              <Button
                type="button"
                variant="primary"
                size="sm"
                disabled={!isActive}
                onClick={handleAddScheme}
                leftIcon={<Plus className="h-4 w-4" />}
              >
                {copy.addSchemeButton}
              </Button>
            </div>
          </Card>
        </div>

        {/* Resulting District + Scheme Scope Summary */}
        <div className="rounded-xl border border-border-default bg-surface-subtle p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-semibold text-ink-primary">
                {copy.resultingSummaryHeading}
              </h3>
              <p className="text-xs text-ink-muted">{copy.resultingSummaryDescription}</p>
            </div>
            <Badge variant={assignment.combinations.length > 0 ? 'brand' : 'warning'} size="sm">
              {assignment.combinations.length}
            </Badge>
          </div>

          {assignment.combinations.length === 0 ? (
            <p className="mt-3 text-xs text-ink-secondary">{copy.resultingSummaryEmpty}</p>
          ) : (
            <ul className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
              {assignment.combinations.map((combo) => {
                const isConflict = conflictKeys.has(combo.key);
                return (
                  <li
                    key={combo.key}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border-default bg-surface-card px-3 py-2 text-xs"
                  >
                    <div className="min-w-0">
                      <p className="font-semibold text-ink-primary">
                        {language === 'hi'
                          ? `${combo.districtLabelHi}, ${combo.stateLabelHi}`
                          : `${combo.districtLabelEn}, ${combo.stateLabelEn}`}
                      </p>
                      <p className="text-ink-secondary">
                        <span className="font-mono">{combo.schemeId}</span> ·{' '}
                        {language === 'hi' ? combo.schemeLabelHi : combo.schemeLabelEn}
                      </p>
                    </div>
                    {isConflict ? (
                      <Badge
                        variant="warning"
                        size="sm"
                        icon={<AlertTriangle className="h-3 w-3" />}
                      >
                        {copy.conflictBadge}
                      </Badge>
                    ) : (
                      <Badge variant="success" size="sm">
                        {copy.clearScopeBadge}
                      </Badge>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>

      {/* Confirmation Modal for Removal */}
      <Modal
        isOpen={Boolean(pendingRemoval)}
        onClose={() => setPendingRemoval(null)}
        title={copy.removeModalTitle}
        description={
          pendingRemoval
            ? pendingRemoval.kind === 'district'
              ? copy.removeDistrictModalBody(pendingRemoval.label, assignment.displayName)
              : copy.removeSchemeModalBody(pendingRemoval.label, assignment.displayName)
            : undefined
        }
        size="sm"
        footer={
          <>
            <Button variant="outline" onClick={() => setPendingRemoval(null)}>
              {copy.removeModalCancel}
            </Button>
            <Button variant="danger" onClick={handleConfirmRemoval}>
              {copy.removeModalConfirm}
            </Button>
          </>
        }
      >
        <p className="text-xs text-ink-muted">{superAdminCopy.detailStatusInMemoryNote}</p>
      </Modal>

      {/* Explicit Conflict Resolution Modal */}
      <Modal
        isOpen={Boolean(pendingConflict)}
        onClose={() => setPendingConflict(null)}
        title={copy.conflictModalTitle}
        description={copy.conflictModalDescription}
        size="md"
        footer={
          <>
            <Button variant="outline" onClick={() => setPendingConflict(null)}>
              {copy.conflictModalCancel}
            </Button>
            <Button variant="primary" onClick={handleConfirmOverlap}>
              {copy.conflictModalConfirm}
            </Button>
          </>
        }
      >
        {pendingConflict && (
          <div className="space-y-3">
            <Alert variant="warning">{copy.conflictModalNotice}</Alert>
            <ul className="space-y-2">
              {pendingConflict.conflicts.map((conflict) => (
                <li
                  key={conflict.combinationKey}
                  className="rounded-lg border border-border-default bg-surface-subtle p-3 text-xs"
                >
                  <p className="font-semibold text-ink-primary">
                    {language === 'hi'
                      ? `${conflict.districtLabelHi}, ${conflict.stateLabelHi}`
                      : `${conflict.districtLabelEn}, ${conflict.stateLabelEn}`}{' '}
                    · <span className="font-mono">{conflict.schemeId}</span>
                  </p>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {conflict.conflictingAdmins.map((other) => (
                      <Badge
                        key={other.adminId}
                        variant={other.status === 'active' ? 'warning' : 'neutral'}
                        size="sm"
                      >
                        {other.adminCode} ({other.displayName}) ·{' '}
                        {superAdminCopy.statusLabels[other.status]}
                      </Badge>
                    ))}
                  </div>
                </li>
              ))}
            </ul>
          </div>
        )}
      </Modal>
    </Section>
  );
}
