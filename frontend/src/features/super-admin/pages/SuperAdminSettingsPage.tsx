import { useEffect, useState } from 'react';
import { RotateCcw, Save, Settings } from 'lucide-react';
import { Alert, Badge, Button, Input, Modal, Section, Select } from '@/components';
import { useLanguage } from '@/context';
import { useDocumentTitle } from '@/hooks';
import { superAdminApi } from '@/services/api';
import { PaymentLimitControlSection } from '@/features/admin/components/PaymentLimitControlSection';
import { useSuperAdminDemoStore } from '../context/superAdminDemoStoreContext';
import { SUPER_ADMIN_GOVERNANCE_COPY } from '../data/superAdminGovernanceCopy';
import type {
  DemoPlatformSettingsInput,
  PlatformSettingsFieldError,
} from '../data/superAdminGovernanceModel';
import {
  DEFAULT_DEMO_PLATFORM_SETTINGS,
  validatePlatformSettings,
} from '../data/superAdminGovernanceUtils';

/**
 * Phase 5.7 Super Admin Platform Settings Page (`/super-admin/settings`).
 * Stores editable safe demonstration settings strictly in React memory with save & reset modals.
 */
export function SuperAdminSettingsPage() {
  const { language } = useLanguage();
  const copy = SUPER_ADMIN_GOVERNANCE_COPY[language].settings;
  const { platformSettings, updatePlatformSettings, resetPlatformSettings } =
    useSuperAdminDemoStore();

  useDocumentTitle(copy.pageTitle);

  const [draftFormState, setDraftFormState] = useState<DemoPlatformSettingsInput | null>(null);

  useEffect(() => {
    let active = true;
    superAdminApi
      .getSettings()
      .then((res) => {
        if (active && res.success && res.data) {
          const s = res.data;
          setDraftFormState({
            platformDisplayName:
              s.platformDisplayName || DEFAULT_DEMO_PLATFORM_SETTINGS.platformDisplayName,
            platformTagline: s.platformTagline || DEFAULT_DEMO_PLATFORM_SETTINGS.platformTagline,
            defaultLanguage: s.defaultLanguage || DEFAULT_DEMO_PLATFORM_SETTINGS.defaultLanguage,
            sessionTimeoutMinutesInfo:
              s.sessionTimeoutMinutesInfo ??
              DEFAULT_DEMO_PLATFORM_SETTINGS.sessionTimeoutMinutesInfo,
            supportContactEmail:
              s.supportContactEmail ||
              s.supportEmail ||
              DEFAULT_DEMO_PLATFORM_SETTINGS.supportContactEmail,
            supportContactPhone:
              s.supportContactPhone ||
              s.supportPhone ||
              DEFAULT_DEMO_PLATFORM_SETTINGS.supportContactPhone,
          });
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);
  const baseFormState: DemoPlatformSettingsInput = {
    platformDisplayName: platformSettings.platformDisplayName,
    platformTagline: platformSettings.platformTagline,
    defaultLanguage: platformSettings.defaultLanguage,
    sessionTimeoutMinutesInfo: platformSettings.sessionTimeoutMinutesInfo,
    supportContactEmail: platformSettings.supportContactEmail,
    supportContactPhone: platformSettings.supportContactPhone,
  };
  const formState: DemoPlatformSettingsInput = draftFormState ?? baseFormState;
  function setFormState(
    next:
      | DemoPlatformSettingsInput
      | ((prev: DemoPlatformSettingsInput) => DemoPlatformSettingsInput),
  ): void {
    setDraftFormState((prev) =>
      typeof next === 'function' ? next(prev ?? baseFormState) : next,
    );
  }

  const [errors, setErrors] = useState<readonly PlatformSettingsFieldError[]>([]);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [confirmSaveOpen, setConfirmSaveOpen] = useState(false);
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);

  function handleRequestSave(): void {
    setFeedback(null);
    const check = validatePlatformSettings(formState, platformSettings);
    if (!check.valid) {
      setErrors(check.errors);
      return;
    }
    setErrors([]);
    setConfirmSaveOpen(true);
  }

  async function handleConfirmSave(): Promise<void> {
    const res = updatePlatformSettings(formState);
    setConfirmSaveOpen(false);
    if (!res.valid) {
      setErrors(res.errors);
      return;
    }
    setErrors([]);
    try {
      await superAdminApi.updateSettings(res.sanitized);
    } catch {
      // Keep local sanitized state if API fails
    }
    setFormState({
      platformDisplayName: res.sanitized.platformDisplayName,
      platformTagline: res.sanitized.platformTagline,
      defaultLanguage: res.sanitized.defaultLanguage,
      sessionTimeoutMinutesInfo: res.sanitized.sessionTimeoutMinutesInfo,
      supportContactEmail: res.sanitized.supportContactEmail,
      supportContactPhone: res.sanitized.supportContactPhone,
    });
    setFeedback(copy.savedFeedback);
  }

  function handleConfirmReset(): void {
    resetPlatformSettings();
    setConfirmResetOpen(false);
    setErrors([]);
    setFormState({
      platformDisplayName: DEFAULT_DEMO_PLATFORM_SETTINGS.platformDisplayName,
      platformTagline: DEFAULT_DEMO_PLATFORM_SETTINGS.platformTagline,
      defaultLanguage: DEFAULT_DEMO_PLATFORM_SETTINGS.defaultLanguage,
      sessionTimeoutMinutesInfo: DEFAULT_DEMO_PLATFORM_SETTINGS.sessionTimeoutMinutesInfo,
      supportContactEmail: DEFAULT_DEMO_PLATFORM_SETTINGS.supportContactEmail,
      supportContactPhone: DEFAULT_DEMO_PLATFORM_SETTINGS.supportContactPhone,
    });
    setFeedback(copy.resetFeedback);
  }

  return (
    <div className="space-y-6">
      <Section
        eyebrow={copy.eyebrow}
        title={copy.heading}
        headingLevel="h1"
        description={copy.subtitle}
        surface="card"
        spacing="lg"
      >
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="warning" size="sm" icon={<Settings className="h-3 w-3" />}>
            {platformSettings.environmentLabel}
          </Badge>
        </div>
      </Section>

      {errors.length > 0 && (
        <Alert variant="danger">
          <ul className="list-disc space-y-1 pl-4 text-sm">
            {errors.map((err) => (
              <li key={err}>{copy.validationErrors[err]}</li>
            ))}
          </ul>
        </Alert>
      )}

      {feedback && (
        <div role="status" aria-live="polite">
          <Alert variant="success">{feedback}</Alert>
        </div>
      )}

      {/* Branding */}
      <Section
        title={copy.brandingSectionTitle}
        description={copy.brandingSectionDescription}
        headingLevel="h2"
        surface="card"
        spacing="md"
      >
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <Input
            id="settings-platform-name"
            label={copy.displayNameLabel}
            value={formState.platformDisplayName}
            onChange={(event) => {
              setFormState((prev) => ({ ...prev, platformDisplayName: event.target.value }));
              setFeedback(null);
            }}
          />
          <Input
            id="settings-platform-tagline"
            label={copy.taglineLabel}
            value={formState.platformTagline}
            onChange={(event) => {
              setFormState((prev) => ({ ...prev, platformTagline: event.target.value }));
              setFeedback(null);
            }}
          />
        </div>
      </Section>

      {/* Language Preferences */}
      <Section
        title={copy.languageSectionTitle}
        description={copy.languageSectionDescription}
        headingLevel="h2"
        surface="card"
        spacing="md"
      >
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <Select
            id="settings-default-language"
            label={copy.defaultLanguageLabel}
            value={formState.defaultLanguage}
            onChange={(event) => {
              setFormState((prev) => ({
                ...prev,
                defaultLanguage: event.target.value as 'en' | 'hi',
              }));
              setFeedback(null);
            }}
            options={[
              { value: 'en', label: 'English (EN)' },
              { value: 'hi', label: 'हिन्दी (HI)' },
            ]}
          />
          <div className="rounded-lg border border-border-strong bg-surface-subtle p-3.5">
            <p className="text-xs font-medium text-ink-muted">{copy.supportedLanguagesLabel}</p>
            <p className="mt-1.5 text-sm font-semibold text-ink-primary">
              {copy.supportedLanguagesValue}
            </p>
          </div>
        </div>
      </Section>

      {/* Session Policy Information */}
      <Section
        title={copy.policySectionTitle}
        description={copy.policySectionDescription}
        headingLevel="h2"
        surface="card"
        spacing="md"
      >
        <div className="max-w-md">
          <Input
            id="settings-session-timeout"
            label={copy.sessionTimeoutLabel}
            type="number"
            min={5}
            max={120}
            hint={copy.sessionTimeoutHint}
            value={String(formState.sessionTimeoutMinutesInfo)}
            onChange={(event) => {
              setFormState((prev) => ({
                ...prev,
                sessionTimeoutMinutesInfo: Number(event.target.value),
              }));
              setFeedback(null);
            }}
          />
        </div>
      </Section>

      {/* Support Contact Display */}
      <Section
        title={copy.contactSectionTitle}
        description={copy.contactSectionDescription}
        headingLevel="h2"
        surface="card"
        spacing="md"
      >
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <Input
            id="settings-support-email"
            label={copy.supportEmailLabel}
            type="email"
            value={formState.supportContactEmail}
            onChange={(event) => {
              setFormState((prev) => ({ ...prev, supportContactEmail: event.target.value }));
              setFeedback(null);
            }}
          />
          <Input
            id="settings-support-phone"
            label={copy.supportPhoneLabel}
            value={formState.supportContactPhone}
            onChange={(event) => {
              setFormState((prev) => ({ ...prev, supportContactPhone: event.target.value }));
              setFeedback(null);
            }}
          />
        </div>
      </Section>

      {/* Environment Disclosure & Actions */}
      <Section
        title={copy.environmentSectionTitle}
        headingLevel="h2"
        surface="card"
        spacing="md"
      >
        <div className="space-y-4">
          <div className="rounded-lg border border-border-default bg-surface-subtle p-3.5">
            <p className="text-xs font-medium text-ink-muted">{copy.environmentLabel}</p>
            <p className="mt-1 text-sm font-semibold text-ink-primary">
              {platformSettings.environmentLabel}
            </p>
            <p className="mt-1 text-xs text-ink-secondary">{copy.environmentDisclosure}</p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Button
              type="button"
              variant="primary"
              onClick={handleRequestSave}
              leftIcon={<Save className="h-4 w-4" />}
            >
              {copy.saveButton}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setFeedback(null);
                setConfirmResetOpen(true);
              }}
              leftIcon={<RotateCcw className="h-4 w-4" />}
            >
              {copy.resetButton}
            </Button>
          </div>
        </div>
      </Section>

      <PaymentLimitControlSection />

      <Modal
        isOpen={confirmSaveOpen}
        onClose={() => setConfirmSaveOpen(false)}
        title={copy.saveModalTitle}
        description={copy.saveModalBody}
        size="sm"
        footer={
          <>
            <Button variant="outline" onClick={() => setConfirmSaveOpen(false)}>
              {copy.cancelButton}
            </Button>
            <Button variant="primary" onClick={handleConfirmSave}>
              {copy.saveModalConfirm}
            </Button>
          </>
        }
      >
        <p className="text-xs text-ink-muted">{copy.environmentDisclosure}</p>
      </Modal>

      <Modal
        isOpen={confirmResetOpen}
        onClose={() => setConfirmResetOpen(false)}
        title={copy.resetModalTitle}
        description={copy.resetModalBody}
        size="sm"
        footer={
          <>
            <Button variant="outline" onClick={() => setConfirmResetOpen(false)}>
              {copy.cancelButton}
            </Button>
            <Button variant="danger" onClick={handleConfirmReset}>
              {copy.resetModalConfirm}
            </Button>
          </>
        }
      >
        <p className="text-xs text-ink-muted">{copy.environmentDisclosure}</p>
      </Modal>
    </div>
  );
}
