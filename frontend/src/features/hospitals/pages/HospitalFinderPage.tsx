import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import { Building2, Globe, Heart, RotateCcw, Search, ShieldAlert } from 'lucide-react';
import { ROUTES } from '@/app/config/routes';
import {
  Alert,
  Badge,
  Button,
  Card,
  Container,
  EmptyState,
  Grid,
  Input,
  Section,
  Select,
} from '@/components';
import { useLanguage } from '@/context';
import { useDocumentTitle } from '@/hooks';
import { cn } from '@/utils';
import { HospitalCard } from '../components/HospitalCard';
import { HOSPITAL_COPY } from '../data/hospitalCopy';
import { PUBLIC_VERIFIED_HOSPITALS_SOURCE } from '../data/mockHospitals';
import { ALL_HOSPITAL_LOCATIONS } from '../data/hospitalValidation';
import type { Hospital, HospitalLocationReference } from '../data/hospitalModel';
import { extractHospitalRecords, normalizeHospitalApiRecord } from '../data/hospitalApiAdapter';
import {
  INITIAL_HOSPITAL_SEARCH_FILTERS,
  getAvailableHospitalStates,
  getDistrictsForHospitalState,
  hasActiveHospitalFilters,
  resetHospitalSearchFilters,
  searchPublicHospitals,
  validateHospitalPinFilter,
  type HospitalSearchFilters,
  type HospitalSearchViewState,
} from '../data/hospitalSearch';
import { usePreferredHospitals } from '../data/usePreferredHospitals';
import { catalogApi } from '@/services/api';

export interface HospitalFinderPageProps {
  readonly recordsSource?: readonly unknown[];
  readonly preferredRoutePath?: string;
  readonly detailsPathPrefix?: string;
}

function buildAvailableDistricts(
  selectedState: string,
  dynamicReference: readonly HospitalLocationReference[],
  effectiveSource: readonly unknown[],
) {
  if (!selectedState) return [];
  const normalizedState = selectedState.trim().toLowerCase();
  const stateEntry = dynamicReference.find(
    (entry) => entry.state.trim().toLowerCase() === normalizedState,
  );
  if (stateEntry && stateEntry.districts.length > 0) {
    const byKey = new Map<string, { value: string; labelEn: string; labelHi: string }>();
    for (const d of stateEntry.districts) {
      const trimmed = d.district.trim();
      const key = trimmed.toLowerCase();
      if (trimmed && !byKey.has(key)) {
        byKey.set(key, {
          value: trimmed,
          labelEn: trimmed,
          labelHi: d.districtHi || trimmed,
        });
      }
    }
    return Array.from(byKey.values()).sort((a, b) => a.labelEn.localeCompare(b.labelEn));
  }
  return getDistrictsForHospitalState(selectedState, effectiveSource, dynamicReference);
}

/**
 * Module E1/E2 — Public Hospital Finder Search & Filter Page ("/hospitals").
 * Uses ONLY `PUBLIC_VERIFIED_HOSPITALS_SOURCE` via `searchPublicHospitals()` so fictional
 * demonstration fixtures are never exposed as genuinely verified hospitals.
 */
export function HospitalFinderPage({
  recordsSource = PUBLIC_VERIFIED_HOSPITALS_SOURCE,
  preferredRoutePath = ROUTES.public.preferredHospitals,
  detailsPathPrefix = '/hospitals',
}: HospitalFinderPageProps = {}) {
  const { language, setLanguage } = useLanguage();
  const copy = HOSPITAL_COPY[language];
  const sc = copy.search;
  const pref = copy.preferred;

  useDocumentTitle(sc.pageTitle);

  const [liveHospitals, setLiveHospitals] = useState<Hospital[]>([]);
  const [liveLocations, setLiveLocations] = useState<HospitalLocationReference[]>([]);
  const [totalCount, setTotalCount] = useState<number | null>(null);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [hasSearched, setHasSearched] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [retrySeq, setRetrySeq] = useState(0);

  useEffect(() => {
    let cancelled = false;
    catalogApi.getHospitalLocations().then((res) => {
      if (!cancelled && res.success && Array.isArray(res.data)) {
        const mapped: HospitalLocationReference[] = res.data.map((item) => ({
          state: item.state,
          stateHi: item.state,
          districts: (item.districts || []).map((d) => ({
            district: d.district,
            districtHi: d.district,
            pinCodes: d.pinCodes || [],
          })),
        }));
        setLiveLocations(mapped);
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const [searchParams] = useSearchParams();
  const [filters, setFilters] = useState<HospitalSearchFilters>(() => ({
    ...INITIAL_HOSPITAL_SEARCH_FILTERS,
    state: searchParams.get('state') || '',
    district: searchParams.get('district') || '',
  }));

  useEffect(() => {
    const trimmedPin = filters.pinCode.trim();
    if (trimmedPin && !validateHospitalPinFilter(trimmedPin).isValid) {
      return;
    }

    let cancelled = false;
    const timer = setTimeout(() => {
      setIsSearching(true);
      setFetchError(null);
      catalogApi
        .getHospitals({
          q: filters.query.trim() || undefined,
          state: filters.state || undefined,
          district: filters.district || undefined,
          pinCode: trimmedPin || undefined,
          page,
          limit: 50,
        })
        .then((res) => {
          if (cancelled) return;
          setIsSearching(false);
          if (!res.success) {
            setFetchError(res.error || 'Unable to load hospitals.');
            return;
          }

          setHasSearched(true);
          const rawRecords = extractHospitalRecords(res.data);
          const paginatedTotal =
            res.data && !Array.isArray(res.data) ? res.data.total : undefined;
          const totalFromMeta = res.meta?.total ?? paginatedTotal ?? rawRecords.length;
          const totalPagesFromMeta =
            res.meta?.totalPages ?? (Math.ceil(totalFromMeta / 50) || 1);

          if (rawRecords.length > 0) {
            setLiveHospitals(rawRecords.map(normalizeHospitalApiRecord));
            setTotalCount(totalFromMeta);
            setTotalPages(totalPagesFromMeta);
          } else {
            setLiveHospitals([]);
            setTotalCount(0);
            setTotalPages(1);
          }
        })
        .catch(() => {
          if (!cancelled) {
            setIsSearching(false);
            setFetchError('Network error while loading verified hospitals.');
          }
        });
    }, 250);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [filters.query, filters.state, filters.district, filters.pinCode, page, retrySeq]);

  const effectiveSource = useMemo(
    () => (liveHospitals.length > 0 ? liveHospitals : recordsSource),
    [liveHospitals, recordsSource],
  );

  const dynamicReference = useMemo(() => {
    return [...ALL_HOSPITAL_LOCATIONS, ...liveLocations];
  }, [liveLocations]);
  const {
    canManagePreferred,
    savedIds,
    feedback: preferredFeedback,
    isHospitalSaved,
    togglePreferredHospital,
  } = usePreferredHospitals(effectiveSource);

  const availableStates = useMemo(() => {
    if (dynamicReference.length > 0) {
      const byKey = new Map<string, { value: string; labelEn: string; labelHi: string }>();
      for (const entry of dynamicReference) {
        const trimmed = entry.state.trim();
        const key = trimmed.toLowerCase();
        if (trimmed && !byKey.has(key)) {
          byKey.set(key, {
            value: trimmed,
            labelEn: trimmed,
            labelHi: entry.stateHi || trimmed,
          });
        }
      }
      return Array.from(byKey.values()).sort((a, b) => a.labelEn.localeCompare(b.labelEn));
    }
    return getAvailableHospitalStates(effectiveSource, dynamicReference);
  }, [dynamicReference, effectiveSource]);

  const availableDistricts = useMemo(
    () => buildAvailableDistricts(filters.state, dynamicReference, effectiveSource),
    [filters.state, dynamicReference, effectiveSource],
  );

  const searchResult = useMemo(() => {
    const pinValidation = validateHospitalPinFilter(filters.pinCode);
    const activeFilters = hasActiveHospitalFilters(filters);

    if (!pinValidation.isValid) {
      return {
        totalVerifiedAvailable: totalCount ?? liveHospitals.length,
        hospitals: [],
        pinValidation,
        hasActiveFilters: activeFilters,
        viewState: 'invalid_pin' as const,
      };
    }

    if (liveHospitals.length > 0) {
      return {
        totalVerifiedAvailable: totalCount ?? liveHospitals.length,
        hospitals: liveHospitals,
        pinValidation,
        hasActiveFilters: activeFilters,
        viewState: 'results' as const,
      };
    }

    if (hasSearched && liveHospitals.length === 0) {
      const emptyState: HospitalSearchViewState = activeFilters
        ? 'no_matches'
        : 'no_verified_hospitals';
      return {
        totalVerifiedAvailable: totalCount ?? 0,
        hospitals: [],
        pinValidation,
        hasActiveFilters: activeFilters,
        viewState: emptyState,
      };
    }

    return searchPublicHospitals(filters, recordsSource, dynamicReference);
  }, [filters, liveHospitals, totalCount, hasSearched, recordsSource, dynamicReference]);

  const stateOptions = useMemo(
    () =>
      availableStates.map((entry) => ({
        value: entry.value,
        label: language === 'hi' ? entry.labelHi : entry.labelEn,
      })),
    [availableStates, language],
  );

  const districtOptions = useMemo(
    () =>
      availableDistricts.map((entry) => ({
        value: entry.value,
        label: language === 'hi' ? entry.labelHi : entry.labelEn,
      })),
    [availableDistricts, language],
  );

  const pinErrorMessage = searchResult.pinValidation.error
    ? copy.validationMessages.invalidPinFormat
    : undefined;

  function handleStateChange(nextState: string): void {
    setPage(1);
    setFilters((prev) => ({
      ...prev,
      state: nextState,
      district: '',
    }));
  }

  function handleClearAllFilters(): void {
    setPage(1);
    setFilters(resetHospitalSearchFilters());
  }

  return (
    <Container className="py-8 sm:py-10">
      <div className="space-y-6 sm:space-y-8">
        <Section
          eyebrow={sc.eyebrow}
          title={sc.heading}
          headingLevel="h1"
          description={sc.subtitle}
          surface="card"
          spacing="lg"
          className="border-t-4 border-t-brand-700 border-border-strong"
          actions={
            <div
              role="group"
              aria-label={sc.languageGroupLabel}
              className="inline-flex items-center rounded-lg border border-border-strong bg-surface-subtle p-0.5"
            >
              <Globe
                className="mr-1 ml-2 hidden h-3.5 w-3.5 text-ink-muted sm:block"
                aria-hidden="true"
              />
              <button
                type="button"
                aria-pressed={language === 'en'}
                onClick={() => setLanguage('en')}
                className={cn(
                  'inline-flex min-h-11 items-center rounded-md px-2.5 text-xs font-semibold transition-colors duration-150',
                  language === 'en'
                    ? 'bg-brand-700 text-ink-inverse'
                    : 'text-ink-secondary hover:text-ink-primary',
                )}
              >
                EN
              </button>
              <button
                type="button"
                lang="hi"
                aria-pressed={language === 'hi'}
                onClick={() => setLanguage('hi')}
                className={cn(
                  'inline-flex min-h-11 items-center rounded-md px-2.5 text-xs font-semibold transition-colors duration-150',
                  language === 'hi'
                    ? 'bg-brand-700 text-ink-inverse'
                    : 'text-ink-secondary hover:text-ink-primary',
                )}
              >
                हिन्दी
              </button>
            </div>
          }
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Badge variant="info">{copy.badge}</Badge>
            {canManagePreferred && (
              <Link
                to={preferredRoutePath}
                className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-border-strong bg-surface-card px-3.5 text-sm font-medium text-ink-primary transition-colors duration-150 hover:bg-surface-subtle"
              >
                <Heart className="h-4 w-4 text-brand-700" aria-hidden="true" />
                <span>{pref.viewPreferredLink(savedIds.length)}</span>
              </Link>
            )}
          </div>
        </Section>

        {preferredFeedback?.kind === 'saved' && (
          <Alert variant="success" role="status">
            {pref.feedbackSaved}
          </Alert>
        )}
        {preferredFeedback?.kind === 'removed' && (
          <Alert variant="info" role="status">
            {pref.feedbackRemoved}
          </Alert>
        )}
        {preferredFeedback?.kind === 'ineligible' && (
          <Alert variant="warning" role="alert">
            {pref.feedbackIneligible}
          </Alert>
        )}
        {preferredFeedback?.kind === 'storage_error' && (
          <Alert variant="danger" role="alert">
            {pref.storageUnavailableError}
          </Alert>
        )}

        <Alert variant="warning" title={sc.trustNoticeTitle}>
          <ul className="mt-1 list-disc space-y-1 pl-5 text-xs leading-relaxed sm:text-sm">
            <li>{copy.disclosures.independentPlatform}</li>
            <li>{copy.disclosures.noInsurerNetworkImplication}</li>
            <li>{copy.disclosures.noCashlessImplication}</li>
            <li>{copy.disclosures.dataNotice}</li>
          </ul>
        </Alert>

        <Card padding="lg" className="space-y-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-base font-semibold text-ink-primary sm:text-lg">
                {sc.filterCardTitle}
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-ink-secondary sm:text-sm">
                {sc.filterInstructions}
              </p>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={!searchResult.hasActiveFilters}
              onClick={handleClearAllFilters}
              leftIcon={<RotateCcw className="h-4 w-4" />}
              className="shrink-0 self-start sm:self-center"
            >
              {sc.clearFiltersButton}
            </Button>
          </div>

          <Grid cols={1} smCols={2} lgCols={4} gap="md">
            <Input
              id="hospital-search-name"
              label={sc.nameLabel}
              type="search"
              value={filters.query}
              onChange={(event) => {
                setPage(1);
                setFilters((prev) => ({ ...prev, query: event.target.value }));
              }}
              placeholder={sc.namePlaceholder}
              leftIcon={<Search className="h-4 w-4" />}
            />

            <Select
              id="hospital-search-state"
              label={sc.stateLabel}
              value={filters.state}
              onChange={(event) => handleStateChange(event.target.value)}
              disabled={stateOptions.length === 0}
              placeholder={
                stateOptions.length === 0 ? sc.stateDisabledPlaceholder : sc.statePlaceholder
              }
              options={stateOptions}
            />

            <Select
              id="hospital-search-district"
              label={sc.districtLabel}
              value={filters.district}
              onChange={(event) => {
                setPage(1);
                setFilters((prev) => ({ ...prev, district: event.target.value }));
              }}
              disabled={districtOptions.length === 0}
              placeholder={
                stateOptions.length === 0
                  ? sc.districtUnavailablePlaceholder
                  : !filters.state
                    ? sc.districtDisabledPlaceholder
                    : sc.districtPlaceholder
              }
              hint={sc.districtHint}
              options={districtOptions}
            />

            <Input
              id="hospital-search-pin"
              label={sc.pinLabel}
              type="text"
              inputMode="numeric"
              maxLength={6}
              value={filters.pinCode}
              onChange={(event) => {
                setPage(1);
                setFilters((prev) => ({ ...prev, pinCode: event.target.value }));
              }}
              placeholder={sc.pinPlaceholder}
              hint={sc.pinHint}
              error={pinErrorMessage}
              className="font-mono tracking-wider tabular-nums"
            />
          </Grid>
        </Card>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <p role="status" aria-live="polite" className="text-sm font-medium text-ink-secondary">
            {isSearching && !searchResult.pinValidation.error ? (
              <span className="inline-flex items-center gap-2 text-brand-700">
                <span className="inline-block h-3.5 w-3.5 animate-spin rounded-full border-2 border-brand-600 border-t-transparent" />
                <span>{language === 'hi' ? 'सत्यापित अस्पतालों में खोज जारी है...' : 'Searching verified hospitals...'}</span>
              </span>
            ) : (
              sc.resultsCountLabel(
                searchResult.hospitals.length,
                searchResult.totalVerifiedAvailable,
              )
            )}
          </p>
        </div>

        {searchResult.viewState === 'invalid_pin' && (
          <EmptyState
            icon={<ShieldAlert className="h-6 w-6" />}
            title={sc.invalidPinTitle}
            description={sc.invalidPinDescription}
            action={
              <Button
                type="button"
                variant="outline"
                onClick={handleClearAllFilters}
                leftIcon={<RotateCcw className="h-4 w-4" />}
              >
                {sc.clearFiltersButton}
              </Button>
            }
          />
        )}

        {!fetchError && searchResult.viewState === 'no_verified_hospitals' && (
          <EmptyState
            icon={<Building2 className="h-6 w-6" />}
            title={sc.emptyVerifiedTitle}
            description={sc.emptyVerifiedDescription}
            action={
              searchResult.hasActiveFilters ? (
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleClearAllFilters}
                  leftIcon={<RotateCcw className="h-4 w-4" />}
                >
                  {sc.clearFiltersButton}
                </Button>
              ) : undefined
            }
          />
        )}

        {searchResult.viewState === 'no_matches' && (
          <EmptyState
            icon={<Search className="h-6 w-6" />}
            title={sc.noMatchesTitle}
            description={sc.noMatchesDescription}
            action={
              <Button
                type="button"
                variant="primary"
                onClick={handleClearAllFilters}
                leftIcon={<RotateCcw className="h-4 w-4" />}
              >
                {sc.clearFiltersButton}
              </Button>
            }
          />
        )}

        {fetchError && (
          <Alert variant="danger" role="alert">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span>
                {language === 'hi'
                  ? `अस्पताल सूची लोड करने में समस्या आई: ${fetchError}`
                  : `Unable to load verified hospitals: ${fetchError}`}
              </span>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setRetrySeq((s) => s + 1)}
              >
                {language === 'hi' ? 'पुनः प्रयास करें' : 'Retry'}
              </Button>
            </div>
          </Alert>
        )}

        {searchResult.viewState === 'results' && (
          <div className="space-y-6">
            <Grid cols={1} mdCols={2} lgCols={3} gap="md">
              {searchResult.hospitals.map((hospital) => (
                <HospitalCard
                  key={hospital.id}
                  hospital={hospital}
                  isSaved={isHospitalSaved(hospital.id)}
                  onTogglePreferred={canManagePreferred ? togglePreferredHospital : undefined}
                  detailsPathPrefix={detailsPathPrefix}
                  locationReference={dynamicReference}
                />
              ))}
            </Grid>

            {totalPages > 1 && (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border-subtle bg-surface-card px-4 py-3">
                <p className="text-xs font-medium text-ink-secondary sm:text-sm">
                  {language === 'hi'
                    ? `पृष्ठ ${page} / ${totalPages}`
                    : `Page ${page} of ${totalPages}`}
                </p>
                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={page <= 1 || isSearching}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                  >
                    {language === 'hi' ? 'पिछला' : 'Previous'}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={page >= totalPages || isSearching}
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  >
                    {language === 'hi' ? 'अगला' : 'Next'}
                  </Button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </Container>
  );
}
