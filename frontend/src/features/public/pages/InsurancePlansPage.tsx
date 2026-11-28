import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router';
import { ArrowRight, Check, Plus, Scale, Search } from 'lucide-react';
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
  INSURANCE_PLAN_CATEGORIES,
  MOCK_INSURANCE_PLANS,
  PLAN_CATEGORY_LABELS_HI,
  PUBLIC_SITE_COPY,
  localizePlan,
  type InsurancePlanCategory,
  type MockInsurancePlan,
} from '@/data';
import { useDocumentTitle } from '@/hooks';
import { formatInrCurrency } from '@/utils';
import { PUBLIC_PAGES_COPY } from '../data/publicPagesCopy';
import { catalogApi, type PlanItem } from '@/services/api';

type SortOption = 'premium_asc' | 'premium_desc' | 'sum_desc';

const MAX_COMPARE_PLANS = 3;

/**
 * Module A4 — Insurance Plans Catalogue ("/plans").
 */
export function InsurancePlansPage() {
  const { language } = useLanguage();
  const copy = PUBLIC_PAGES_COPY[language].plans;
  const common = PUBLIC_PAGES_COPY[language].common;
  const disclosures = PUBLIC_SITE_COPY[language].disclosures;

  useDocumentTitle(copy.pageTitle);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'all' | InsurancePlanCategory>('all');
  const [sortBy, setSortBy] = useState<SortOption>('premium_asc');
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [livePlans, setLivePlans] = useState<PlanItem[]>([]);

  useEffect(() => {
    let cancelled = false;
    catalogApi.getPlans().then((res) => {
      if (!cancelled && res.success && res.data && res.data.length > 0) {
        setLivePlans(res.data);
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const localizedPlans = useMemo(() => {
    if (livePlans.length > 0) {
      return livePlans.map((p): MockInsurancePlan => ({
        id: p.slug,
        code: p.slug.toUpperCase(),
        name: language === 'hi' && p.nameHi ? p.nameHi : p.name,
        category: p.category as InsurancePlanCategory,
        categoryLabel: p.category,
        providerLabel: 'Network Insurer',
        sumInsuredInr: 500000,
        indicativeAnnualPremiumInr: p.indicativeAnnualPremiumStartingInr || 5000,
        waitingPeriodMonths: p.waitingPeriodPreExistingMonths || 24,
        roomRentRule: p.roomRentLimitEn || 'Standard Room',
        preHospitalizationDays: 30,
        postHospitalizationDays: 60,
        dayCareCovered: (p.dayCareProceduresCount || 0) > 0,
        annualCheckupIncluded: true,
        copayPercent: 0,
        summary: `Entry age ${p.entryAgeMin}-${p.entryAgeMax} yrs. Waiting period ${p.waitingPeriodPreExistingMonths} months for pre-existing conditions.`,
        eligibilitySummary: `Entry age: ${p.entryAgeMin} - ${p.entryAgeMax} years`,
        keyHighlights: [p.sumInsuredRange, p.roomRentLimitEn],
        exclusions: ['Self-inflicted injuries', 'Cosmetic surgeries'],
        underwritingNotes: ['Subject to standard underwriting.'],
        isDemoData: true,
      }));
    }
    return MOCK_INSURANCE_PLANS.map((p) => localizePlan(p, language));
  }, [livePlans, language]);

  const categoryOptions = useMemo(
    () =>
      INSURANCE_PLAN_CATEGORIES.map((c) => ({
        value: c.value,
        label: language === 'hi' ? PLAN_CATEGORY_LABELS_HI[c.value] : c.label,
      })),
    [language],
  );

  const filteredPlans = useMemo(() => {
    const normalized = searchQuery.trim().toLowerCase();
    const matches = localizedPlans.filter((plan) => {
      const matchesCategory = selectedCategory === 'all' || plan.category === selectedCategory;
      const matchesQuery =
        normalized.length === 0 ||
        plan.name.toLowerCase().includes(normalized) ||
        plan.code.toLowerCase().includes(normalized) ||
        plan.summary.toLowerCase().includes(normalized) ||
        plan.categoryLabel.toLowerCase().includes(normalized);
      return matchesCategory && matchesQuery;
    });

    return [...matches].sort((a, b) => {
      if (sortBy === 'premium_asc') {
        return a.indicativeAnnualPremiumInr - b.indicativeAnnualPremiumInr;
      }
      if (sortBy === 'premium_desc') {
        return b.indicativeAnnualPremiumInr - a.indicativeAnnualPremiumInr;
      }
      return b.sumInsuredInr - a.sumInsuredInr;
    });
  }, [localizedPlans, searchQuery, selectedCategory, sortBy]);

  function toggleCompare(planId: string): void {
    setCompareIds((current) => {
      if (current.includes(planId)) {
        return current.filter((id) => id !== planId);
      }
      if (current.length >= MAX_COMPARE_PLANS) {
        return current;
      }
      return [...current, planId];
    });
  }

  function resetFilters(): void {
    setSearchQuery('');
    setSelectedCategory('all');
    setSortBy('premium_asc');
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
        <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
          <div className="md:col-span-5">
            <Input
              label={copy.searchLabel}
              placeholder={copy.searchPlaceholder}
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              leftIcon={<Search className="h-4 w-4" />}
            />
          </div>
          <div className="md:col-span-3">
            <Select
              label={copy.categoryLabel}
              value={selectedCategory}
              onChange={(event) =>
                setSelectedCategory(event.target.value as 'all' | InsurancePlanCategory)
              }
              options={categoryOptions}
            />
          </div>
          <div className="md:col-span-4">
            <Select
              label={copy.sortLabel}
              value={sortBy}
              onChange={(event) => setSortBy(event.target.value as SortOption)}
              options={copy.sortOptions}
            />
          </div>
        </div>
      </Section>


      <div className="flex flex-wrap items-center justify-between gap-3">
        <p role="status" aria-live="polite" className="text-sm text-ink-secondary">
          {copy.showingCount(filteredPlans.length)}
        </p>

        <div className="flex flex-wrap items-center gap-2">
          {compareIds.length >= MAX_COMPARE_PLANS && (
            <span className="text-xs text-ink-muted">{copy.compareLimitNotice}</span>
          )}
          {compareIds.length > 0 && (
            <Link
              to={`${ROUTES.public.comparePlans}?ids=${compareIds.join(',')}`}
              className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-brand-700 px-4 text-sm font-medium text-ink-inverse hover:bg-brand-800"
            >
              <Scale className="h-4 w-4" aria-hidden="true" />
              <span>{copy.compareSelected(compareIds.length)}</span>
            </Link>
          )}
        </div>
      </div>

      {filteredPlans.length === 0 ? (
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
          {filteredPlans.map((plan) => {
            const isSelected = compareIds.includes(plan.id);
            const atLimit = !isSelected && compareIds.length >= MAX_COMPARE_PLANS;
            return (
              <Card key={plan.id} as="article" padding="md" className="flex flex-col justify-between">
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <Badge variant="secondary" size="sm">
                      {plan.categoryLabel}
                    </Badge>
                    <span className="font-mono text-xs text-ink-muted">{plan.code}</span>
                  </div>

                  <CardHeader>
                    <CardTitle as="h2" className="text-base sm:text-lg">
                      {plan.name}
                    </CardTitle>
                    <CardDescription>{plan.summary}</CardDescription>
                  </CardHeader>

                  <dl className="grid grid-cols-2 gap-3 rounded-lg border border-border-subtle bg-surface-subtle p-3">
                    <div>
                      <dt className="text-xs text-ink-muted">{common.sumInsured}</dt>
                      <dd className="mt-0.5 text-sm font-semibold text-ink-primary tabular-nums">
                        {formatInrCurrency(plan.sumInsuredInr)}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs text-ink-muted">{common.indicativePerYear}</dt>
                      <dd className="mt-0.5 text-sm font-semibold text-brand-800 tabular-nums">
                        {formatInrCurrency(plan.indicativeAnnualPremiumInr)}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs text-ink-muted">{copy.waitingPeriodLabel}</dt>
                      <dd className="mt-0.5 text-xs font-medium text-ink-primary">
                        {copy.monthsUnit(plan.waitingPeriodMonths)}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs text-ink-muted">{copy.copayLabel}</dt>
                      <dd className="mt-0.5 text-xs font-medium text-ink-primary">
                        {plan.copayPercent}%
                      </dd>
                    </div>
                  </dl>
                </div>

                <CardFooter className="mt-4 flex flex-wrap items-center gap-2 border-t border-border-subtle pt-4">
                  <Link
                    to={`/plans/${plan.id}`}
                    className="inline-flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-lg bg-brand-700 px-3.5 text-sm font-medium text-ink-inverse hover:bg-brand-800"
                  >
                    <span>{common.viewDetails}</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                  <Button
                    type="button"
                    variant={isSelected ? 'secondary' : 'outline'}
                    disabled={atLimit}
                    onClick={() => toggleCompare(plan.id)}
                    aria-pressed={isSelected}
                    leftIcon={isSelected ? <Check className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
                  >
                    {isSelected ? copy.selectedForCompare : copy.addToCompare}
                  </Button>
                </CardFooter>
              </Card>
            );
          })}
        </Grid>
      )}

      <Alert variant="info" title={copy.disclosureTitle}>
        {disclosures.noOutcomeGuarantee} {disclosures.conditionalCardIssuance}
      </Alert>
    </div>
  );
}
