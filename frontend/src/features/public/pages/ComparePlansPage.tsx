import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import { ArrowRight, Plus, Trash2 } from 'lucide-react';
import { ROUTES } from '@/app/config/routes';
import {
  Alert,
  Badge,
  Breadcrumb,
  Button,
  Card,
  Section,
  Select,
} from '@/components';
import { useLanguage } from '@/context';
import {
  MOCK_INSURANCE_PLANS,
  PUBLIC_SITE_COPY,
  localizePlan,
  type MockInsurancePlan,
} from '@/data';
import { useDocumentTitle } from '@/hooks';
import { formatInrCurrency } from '@/utils';
import { PUBLIC_PAGES_COPY } from '../data/publicPagesCopy';
import { mapLivePlanToUi } from '../data/catalogAdapters';
import { catalogApi, type PlanItem } from '@/services/api';

const DEFAULT_COMPARE_IDS = ['family-shield-5l', 'family-comprehensive-10l'];
const MAX_COMPARE_COUNT = 3;

function parseInitialIds(
  param: string | null,
  availableIds: readonly string[],
): string[] {
  if (!param) {
    return DEFAULT_COMPARE_IDS.filter((id) => availableIds.includes(id));
  }
  const validIds = param
    .split(',')
    .map((id) => id.trim())
    .filter((id) => availableIds.includes(id));

  const uniqueValid = Array.from(new Set(validIds)).slice(0, MAX_COMPARE_COUNT);
  if (uniqueValid.length >= 2) {
    return uniqueValid;
  }
  if (uniqueValid.length === 1) {
    const fallback = availableIds.find((id) => id !== uniqueValid[0]);
    return fallback ? [uniqueValid[0]!, fallback] : uniqueValid;
  }
  return DEFAULT_COMPARE_IDS;
}

/**
 * Module A6 — Compare Plans Page ("/plans/compare").
 * Supports comparing up to 3 illustrative plans with mobile cards and desktop comparison table.
 */
export function ComparePlansPage() {
  const [searchParams] = useSearchParams();
  const { language } = useLanguage();
  const copy = PUBLIC_PAGES_COPY[language].compare;
  const common = PUBLIC_PAGES_COPY[language].common;
  const disclosures = PUBLIC_SITE_COPY[language].disclosures;

  useDocumentTitle(copy.pageTitle);

  const [livePlans, setLivePlans] = useState<PlanItem[]>([]);

  useEffect(() => {
    let cancelled = false;
    catalogApi.getPlans().then((res) => {
      if (!cancelled && res.success && Array.isArray(res.data) && res.data.length > 0) {
        setLivePlans(res.data);
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const localizedCatalog = useMemo(() => {
    const byId = new Map<string, MockInsurancePlan>();
    for (const p of livePlans) {
      const mapped = mapLivePlanToUi(p, language);
      byId.set(mapped.id, mapped);
    }
    for (const p of MOCK_INSURANCE_PLANS) {
      if (!byId.has(p.id)) {
        byId.set(p.id, localizePlan(p, language));
      }
    }
    return Array.from(byId.values());
  }, [livePlans, language]);

  const catalogIds = useMemo(() => localizedCatalog.map((p) => p.id), [localizedCatalog]);
  const idsParam = searchParams.get('ids');

  const [userSelectedIds, setUserSelectedIds] = useState<string[] | null>(null);
  const selectedIds = useMemo(
    () => userSelectedIds ?? parseInitialIds(idsParam, catalogIds),
    [userSelectedIds, idsParam, catalogIds],
  );
  const [planToAdd, setPlanToAdd] = useState('');

  const selectedPlans = useMemo(
    () =>
      selectedIds
        .map((id) => localizedCatalog.find((plan) => plan.id === id))
        .filter((plan): plan is MockInsurancePlan => Boolean(plan)),
    [selectedIds, localizedCatalog],
  );

  const availablePlans = useMemo(
    () => localizedCatalog.filter((plan) => !selectedIds.includes(plan.id)),
    [selectedIds, localizedCatalog],
  );

  const comparisonRows = useMemo(
    () => [
      { label: copy.rows.category, getValue: (plan: MockInsurancePlan) => plan.categoryLabel },
      { label: copy.rows.provider, getValue: (plan: MockInsurancePlan) => plan.providerLabel },
      {
        label: copy.rows.sumInsured,
        getValue: (plan: MockInsurancePlan) => formatInrCurrency(plan.sumInsuredInr),
      },
      {
        label: copy.rows.premium,
        getValue: (plan: MockInsurancePlan) =>
          `${formatInrCurrency(plan.indicativeAnnualPremiumInr)} ${copy.rows.perYear}`,
      },
      {
        label: copy.rows.waitingPeriod,
        getValue: (plan: MockInsurancePlan) => `${plan.waitingPeriodMonths} ${copy.rows.months}`,
      },
      { label: copy.rows.roomRent, getValue: (plan: MockInsurancePlan) => plan.roomRentRule },
      {
        label: copy.rows.prePost,
        getValue: (plan: MockInsurancePlan) =>
          plan.preHospitalizationDays > 0
            ? `${plan.preHospitalizationDays} / ${plan.postHospitalizationDays}`
            : copy.rows.fixedBenefitNa,
      },
      {
        label: copy.rows.dayCare,
        getValue: (plan: MockInsurancePlan) =>
          plan.dayCareCovered ? copy.rows.included : copy.rows.notApplicable,
      },
      {
        label: copy.rows.annualCheckup,
        getValue: (plan: MockInsurancePlan) =>
          plan.annualCheckupIncluded ? copy.rows.included : copy.rows.notIncluded,
      },
      {
        label: copy.rows.copay,
        getValue: (plan: MockInsurancePlan) =>
          plan.copayPercent === 0 ? copy.rows.copayZero : `${plan.copayPercent}%`,
      },
      {
        label: copy.rows.eligibility,
        getValue: (plan: MockInsurancePlan) => plan.eligibilitySummary,
      },
    ],
    [copy.rows],
  );

  function handleAddPlan(): void {
    if (!planToAdd || selectedIds.length >= MAX_COMPARE_COUNT || selectedIds.includes(planToAdd)) {
      return;
    }
    setUserSelectedIds([...selectedIds, planToAdd]);
    setPlanToAdd('');
  }

  function handleRemovePlan(planId: string): void {
    if (selectedIds.length <= 2) {
      return;
    }
    setUserSelectedIds(selectedIds.filter((id) => id !== planId));
  }

  return (
    <div className="space-y-6 sm:space-y-8">
      <Breadcrumb
        items={[
          { label: common.home, to: ROUTES.public.home },
          { label: PUBLIC_PAGES_COPY[language].plans.breadcrumb, to: ROUTES.public.insurancePlans },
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
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="flex items-center gap-2">
            <Badge variant="brand">
              {copy.selectedLabel(selectedPlans.length, MAX_COMPARE_COUNT)}
            </Badge>
          </div>

          <div className="flex flex-wrap items-end gap-2">
            <div className="min-w-[220px] flex-1">
              <Select
                label={copy.addPlanLabel}
                value={planToAdd}
                disabled={selectedIds.length >= MAX_COMPARE_COUNT}
                onChange={(event) => setPlanToAdd(event.target.value)}
                options={[
                  {
                    value: '',
                    label:
                      selectedIds.length >= MAX_COMPARE_COUNT
                        ? copy.allPlansAdded
                        : copy.addPlanPlaceholder,
                  },
                  ...availablePlans.map((plan) => ({
                    value: plan.id,
                    label: `${plan.name} (${formatInrCurrency(plan.sumInsuredInr)})`,
                  })),
                ]}
              />
            </div>
            <Button
              type="button"
              variant="primary"
              disabled={!planToAdd || selectedIds.length >= MAX_COMPARE_COUNT}
              onClick={handleAddPlan}
              leftIcon={<Plus className="h-4 w-4" />}
            >
              {common.compare}
            </Button>
          </div>
        </div>
      </Section>


      {/* Mobile Cards (< md) */}
      <div className="space-y-4 md:hidden">
        {selectedPlans.map((plan) => (
          <Card key={plan.id} padding="md" className="space-y-3">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="font-mono text-xs text-ink-muted">{plan.code}</p>
                <h2 className="text-base font-semibold text-ink-primary">{plan.name}</h2>
              </div>
              {selectedPlans.length > 2 && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => handleRemovePlan(plan.id)}
                  leftIcon={<Trash2 className="h-3.5 w-3.5" />}
                >
                  {copy.removePlan}
                </Button>
              )}
            </div>
            <dl className="divide-y divide-border-subtle text-sm">
              {comparisonRows.map((row) => (
                <div key={row.label} className="flex justify-between gap-3 py-2">
                  <dt className="text-xs font-medium text-ink-muted">{row.label}</dt>
                  <dd className="text-right text-xs font-semibold text-ink-primary">
                    {row.getValue(plan)}
                  </dd>
                </div>
              ))}
            </dl>
            <Link
              to={`/plans/${plan.id}`}
              className="inline-flex min-h-11 w-full items-center justify-center gap-1.5 rounded-lg bg-brand-700 px-4 text-sm font-medium text-ink-inverse hover:bg-brand-800"
            >
              <span>{copy.viewDetails}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </Card>
        ))}
      </div>

      {/* Desktop Comparison Table (md+) */}
      <Card padding="none" className="hidden overflow-hidden border-border-strong md:block">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead className="border-b-2 border-accent-saffron bg-brand-700 text-ink-inverse">
              <tr>
                <th scope="col" className="w-56 px-4 py-4 text-xs font-semibold uppercase text-brand-100">
                  {copy.attributeHeading}
                </th>
                {selectedPlans.map((plan) => (
                  <th key={plan.id} scope="col" className="px-4 py-4 align-top">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="font-mono text-xs font-normal text-brand-200">
                          {plan.code}
                        </span>
                        <p className="text-sm font-semibold text-ink-inverse">{plan.name}</p>
                      </div>
                      {selectedPlans.length > 2 && (
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => handleRemovePlan(plan.id)}
                          aria-label={`${copy.removePlan} ${plan.name}`}
                          leftIcon={<Trash2 className="h-3.5 w-3.5" />}
                        >
                          {copy.removePlan}
                        </Button>
                      )}
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-border-subtle bg-surface-card">
              {comparisonRows.map((row) => (
                <tr key={row.label} className="hover:bg-surface-subtle/50">
                  <th scope="row" className="px-4 py-3 text-xs font-semibold text-ink-muted">
                    {row.label}
                  </th>
                  {selectedPlans.map((plan) => (
                    <td key={plan.id} className="px-4 py-3 text-sm text-ink-primary">
                      {row.getValue(plan)}
                    </td>
                  ))}
                </tr>
              ))}
              <tr>
                <th scope="row" className="px-4 py-3 text-xs font-semibold text-ink-muted">
                  {copy.viewDetails}
                </th>
                {selectedPlans.map((plan) => (
                  <td key={plan.id} className="px-4 py-3">
                    <Link
                      to={`/plans/${plan.id}`}
                      className="inline-flex min-h-10 items-center gap-1.5 rounded-lg bg-brand-700 px-3.5 text-xs font-semibold text-ink-inverse hover:bg-brand-800"
                    >
                      <span>{copy.viewDetails}</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      </Card>

      <Alert variant="info" title={copy.disclosureTitle}>
        {disclosures.noOutcomeGuarantee} {disclosures.conditionalCardIssuance}
      </Alert>
    </div>
  );
}
