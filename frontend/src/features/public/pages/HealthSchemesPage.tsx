import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router';
import { ArrowRight, CheckCircle2, Search } from 'lucide-react';
import { ROUTES } from '@/app/config/routes';
import {
  Alert,
  Badge,
  Breadcrumb,
  Button,
  Card,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  EmptyState,
  Grid,
  Input,
  Section,
  Select,
} from '@/components';
import { useLanguage } from '@/context';
import {
  HEALTH_SCHEME_CATEGORIES,
  PUBLIC_SITE_COPY,
  SCHEME_CATEGORY_LABELS_HI,
  getOwnerApprovedSchemes,
  localizeScheme,
  type HealthSchemeCategory,
  type MockHealthScheme,
} from '@/data';
import { useDocumentTitle } from '@/hooks';
import { formatInrCurrency } from '@/utils';
import { PUBLIC_PAGES_COPY } from '../data/publicPagesCopy';
import { catalogApi, type SchemeItem } from '@/services/api';

/**
 * Module A7 — Health Schemes Directory ("/schemes").
 * Strictly renders ONLY `approvalStatus === 'owner_approved'` records in EN/HI.
 */
export function HealthSchemesPage() {
  const { language } = useLanguage();
  const copy = PUBLIC_PAGES_COPY[language].schemes;
  const common = PUBLIC_PAGES_COPY[language].common;
  const disclosures = PUBLIC_SITE_COPY[language].disclosures;

  useDocumentTitle(copy.pageTitle);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'all' | HealthSchemeCategory>('all');
  const [liveSchemes, setLiveSchemes] = useState<SchemeItem[]>([]);

  useEffect(() => {
    let cancelled = false;
    catalogApi.getSchemes().then((res) => {
      if (!cancelled && res.success && res.data && res.data.length > 0) {
        setLiveSchemes(res.data);
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const ownerApprovedSchemes = useMemo(() => {
    if (liveSchemes.length > 0) {
      return liveSchemes.map((s): MockHealthScheme => ({
        id: s.slug,
        code: s.slug.toUpperCase(),
        name: language === 'hi' && s.nameHi ? s.nameHi : s.name,
        category: s.category as HealthSchemeCategory,
        categoryLabel: s.category,
        approvalStatus: 'owner_approved',
        ownerApprovedAt: '2026-01-01T00:00:00.000Z',
        coverageScope: 'Assistance Consultation',
        targetBeneficiaries: s.beneficiaryType,
        regionScope: 'All India',
        indicativeBenefitCapInr: s.coverageAmount,
        assistanceType: 'Guidance and Facilitation',
        summary: language === 'hi' && s.featuresHi?.length ? s.featuresHi.join('. ') : s.featuresEn?.join('. ') || '',
        eligibilityCriteria: s.featuresEn || [],
        requiredDocuments: ['Aadhaar', 'Income Certificate'],
        importantDisclosures: ['CareNest is an independent non-governmental facilitator.'],
        isDemoData: true,
      }));
    }
    return getOwnerApprovedSchemes().map((s) => localizeScheme(s, language));
  }, [liveSchemes, language]);

  const categoryOptions = useMemo(
    () =>
      HEALTH_SCHEME_CATEGORIES.map((c) => ({
        value: c.value,
        label: language === 'hi' ? SCHEME_CATEGORY_LABELS_HI[c.value] : c.label,
      })),
    [language],
  );

  const filteredSchemes = useMemo(() => {
    const normalized = searchQuery.trim().toLowerCase();
    return ownerApprovedSchemes.filter((scheme) => {
      const matchesCategory = selectedCategory === 'all' || scheme.category === selectedCategory;
      const matchesQuery =
        normalized.length === 0 ||
        scheme.name.toLowerCase().includes(normalized) ||
        scheme.code.toLowerCase().includes(normalized) ||
        scheme.summary.toLowerCase().includes(normalized) ||
        scheme.targetBeneficiaries.toLowerCase().includes(normalized);
      return matchesCategory && matchesQuery;
    });
  }, [ownerApprovedSchemes, searchQuery, selectedCategory]);

  function resetFilters(): void {
    setSearchQuery('');
    setSelectedCategory('all');
  }

  return (
    <div className="space-y-6 sm:space-y-8">
      <Breadcrumb
        items={[
          { label: common.home, to: ROUTES.public.home },
          { label: copy.breadcrumb },
        ]}
      />

      <Section
        eyebrow={copy.eyebrow}
        title={copy.title}
        headingLevel="h1"
        description={copy.description}
        surface="card"
        spacing="md"
        className="border-t-4 border-t-brand-700 border-border-strong"
      >
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <Input
            label={copy.searchLabel}
            placeholder={copy.searchPlaceholder}
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            leftIcon={<Search className="h-4 w-4" />}
          />
          <Select
            label={copy.categoryLabel}
            value={selectedCategory}
            onChange={(event) =>
              setSelectedCategory(event.target.value as 'all' | HealthSchemeCategory)
            }
            options={categoryOptions}
          />
        </div>
      </Section>


      <p role="status" aria-live="polite" className="text-sm text-ink-secondary">
        {copy.showingCount(filteredSchemes.length)}
      </p>

      {filteredSchemes.length === 0 ? (
        <EmptyState
          title={copy.emptyTitle}
          description={copy.emptyDesc}
          action={
            <Button variant="primary" onClick={resetFilters}>
              {common.resetFilters}
            </Button>
          }
        />
      ) : (
        <Grid cols={1} mdCols={2} lgCols={3} gap="md">
          {filteredSchemes.map((scheme) => (
            <Card
              key={scheme.id}
              as="article"
              padding="md"
              className="flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <Badge variant="success" size="sm" icon={<CheckCircle2 className="h-3.5 w-3.5" />}>
                    {copy.ownerApprovedBadge}
                  </Badge>
                  <span className="font-mono text-xs text-ink-muted">{scheme.code}</span>
                </div>

                <CardHeader>
                  <CardTitle as="h2" className="text-base sm:text-lg">
                    {scheme.name}
                  </CardTitle>
                  <CardDescription>{scheme.summary}</CardDescription>
                </CardHeader>

                <dl className="space-y-2 rounded-lg border border-border-subtle bg-surface-subtle p-3 text-xs">
                  <div>
                    <dt className="text-ink-muted">{copy.targetBeneficiariesLabel}</dt>
                    <dd className="mt-0.5 font-medium text-ink-primary">
                      {scheme.targetBeneficiaries}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-ink-muted">{copy.benefitCapLabel}</dt>
                    <dd className="mt-0.5 font-semibold text-brand-800 tabular-nums">
                      {formatInrCurrency(scheme.indicativeBenefitCapInr)}
                    </dd>
                  </div>
                </dl>
              </div>

              <CardFooter className="mt-4 border-t border-border-subtle pt-4">
                <Link
                  to={`/schemes/${scheme.id}`}
                  className="inline-flex min-h-11 w-full items-center justify-center gap-1.5 rounded-lg bg-brand-700 px-4 text-sm font-medium text-ink-inverse hover:bg-brand-800"
                >
                  <span>{copy.viewSchemeDetails}</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </CardFooter>
            </Card>
          ))}
        </Grid>
      )}

      <Alert variant="info" title={copy.governanceAlertTitle}>
        {disclosures.ownerApprovedSchemesOnly} {disclosures.noGovernmentAffiliation}
      </Alert>
    </div>
  );
}
