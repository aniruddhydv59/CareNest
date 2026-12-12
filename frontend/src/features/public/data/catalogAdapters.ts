import type { SupportedLanguage } from '@/context';
import {
  PLAN_CATEGORY_LABELS_HI,
  getPlanById,
  localizePlan,
  type InsurancePlanCategory,
  type MockInsurancePlan,
} from '@/data';
import type { PlanItem } from '@/services/api';

const LIVE_PLAN_FALLBACK_ALIASES: Record<string, string> = {
  'individual-secure-3l': 'individual-core-3l',
  'senior-care-gold-5l': 'senior-dignity-7l',
};

/**
 * Normalizes a live `/catalog/plans` API record into `MockInsurancePlan`,
 * merging localized Hindi copy when available while keeping server numbers authoritative.
 */
export function mapLivePlanToUi(
  plan: PlanItem,
  language: SupportedLanguage,
): MockInsurancePlan {
  const staticMatch =
    getPlanById(plan.slug) ?? getPlanById(LIVE_PLAN_FALLBACK_ALIASES[plan.slug] || '');
  const localizedFallback = staticMatch ? localizePlan(staticMatch, language) : undefined;
  const category = (plan.category || localizedFallback?.category || 'individual') as InsurancePlanCategory;

  const sumInsuredInr =
    plan.sumInsuredInr ?? localizedFallback?.sumInsuredInr ?? 500000;
  const indicativeAnnualPremiumInr =
    plan.indicativeAnnualPremiumInr ??
    plan.indicativeAnnualPremiumStartingInr ??
    localizedFallback?.indicativeAnnualPremiumInr ??
    5000;
  const waitingPeriodMonths =
    plan.waitingPeriodMonths ??
    plan.waitingPeriodPreExistingMonths ??
    localizedFallback?.waitingPeriodMonths ??
    24;

  const fallbackEligibility =
    plan.entryAgeMin !== undefined && plan.entryAgeMax !== undefined
      ? language === 'hi'
        ? `प्रवेश आयु: ${plan.entryAgeMin} - ${plan.entryAgeMax} वर्ष`
        : `Entry age: ${plan.entryAgeMin} - ${plan.entryAgeMax} years`
      : language === 'hi'
        ? 'बीमाकर्ता पात्रता मानदंडों के अधीन'
        : 'Subject to insurer eligibility criteria';

  return {
    id: plan.slug,
    code: plan.code || plan.slug.toUpperCase(),
    name:
      language === 'hi'
        ? plan.nameHi || localizedFallback?.name || plan.name
        : plan.name,
    category,
    categoryLabel:
      language === 'hi'
        ? PLAN_CATEGORY_LABELS_HI[category] || localizedFallback?.categoryLabel || plan.category
        : plan.categoryLabel || localizedFallback?.categoryLabel || plan.category,
    providerLabel:
      language === 'hi'
        ? localizedFallback?.providerLabel || plan.providerLabel || 'प्रतीकात्मक बीमाकर्ता'
        : plan.providerLabel || localizedFallback?.providerLabel || 'Indicative Insurer Profile',
    sumInsuredInr,
    indicativeAnnualPremiumInr,
    waitingPeriodMonths,
    roomRentRule:
      language === 'hi'
        ? localizedFallback?.roomRentRule || plan.roomRentRule || 'मानक कमरा'
        : plan.roomRentRule || plan.roomRentLimitEn || localizedFallback?.roomRentRule || 'Standard Room',
    preHospitalizationDays:
      plan.preHospitalizationDays ?? localizedFallback?.preHospitalizationDays ?? 30,
    postHospitalizationDays:
      plan.postHospitalizationDays ?? localizedFallback?.postHospitalizationDays ?? 60,
    dayCareCovered:
      plan.dayCareCovered ??
      ((plan.dayCareProceduresCount ?? 0) > 0 || (localizedFallback?.dayCareCovered ?? true)),
    annualCheckupIncluded:
      plan.annualCheckupIncluded ?? localizedFallback?.annualCheckupIncluded ?? true,
    copayPercent: plan.copayPercent ?? localizedFallback?.copayPercent ?? 0,
    summary:
      language === 'hi'
        ? localizedFallback?.summary || plan.summary || fallbackEligibility
        : plan.summary || localizedFallback?.summary || fallbackEligibility,
    eligibilitySummary:
      language === 'hi'
        ? localizedFallback?.eligibilitySummary || plan.eligibilitySummary || fallbackEligibility
        : plan.eligibilitySummary || localizedFallback?.eligibilitySummary || fallbackEligibility,
    keyHighlights:
      language === 'hi' && localizedFallback?.keyHighlights.length
        ? localizedFallback.keyHighlights
        : plan.keyHighlights?.length
          ? plan.keyHighlights
          : localizedFallback?.keyHighlights ?? [],
    exclusions:
      language === 'hi' && localizedFallback?.exclusions.length
        ? localizedFallback.exclusions
        : plan.exclusions?.length && language !== 'hi'
          ? plan.exclusions
          : localizedFallback?.exclusions ?? [
              language === 'hi'
                ? 'मानक अंडरराइटिंग अपवर्जन लागू होते हैं।'
                : 'Standard underwriting exclusions apply.',
            ],
    underwritingNotes:
      language === 'hi' && localizedFallback?.underwritingNotes.length
        ? localizedFallback.underwritingNotes
        : plan.underwritingNotes?.length && language !== 'hi'
          ? plan.underwritingNotes
          : localizedFallback?.underwritingNotes ?? [
              language === 'hi'
                ? 'मानक अंडरराइटिंग के अधीन।'
                : 'Subject to standard underwriting.',
            ],
    isDemoData: true,
  };
}

