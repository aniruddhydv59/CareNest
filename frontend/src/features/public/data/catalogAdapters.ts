import type { SupportedLanguage } from '@/context';
import {
  PLAN_CATEGORY_LABELS_HI,
  SCHEME_CATEGORY_LABELS_HI,
  getOwnerApprovedSchemeById,
  getPlanById,
  localizePlan,
  localizeScheme,
  type HealthSchemeCategory,
  type InsurancePlanCategory,
  type MockHealthScheme,
  type MockInsurancePlan,
} from '@/data';
import type { PlanItem, SchemeItem } from '@/services/api';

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

/**
 * Normalizes a live `/catalog/schemes` API record into `MockHealthScheme`,
 * supporting both canonical backend fields and localized Hindi fallback copy.
 */
export function mapLiveSchemeToUi(
  scheme: SchemeItem,
  language: SupportedLanguage,
): MockHealthScheme {
  const staticMatch = getOwnerApprovedSchemeById(scheme.slug);
  const localizedFallback = staticMatch ? localizeScheme(staticMatch, language) : undefined;
  const category = (scheme.category || localizedFallback?.category || 'preventive_care') as HealthSchemeCategory;

  const fallbackSummary =
    (language === 'hi' && scheme.featuresHi?.length
      ? scheme.featuresHi.join('. ')
      : scheme.featuresEn?.join('. ')) || '';

  return {
    id: scheme.slug,
    code: scheme.code || scheme.slug.toUpperCase(),
    name:
      language === 'hi'
        ? scheme.nameHi || localizedFallback?.name || scheme.name
        : scheme.name,
    category,
    categoryLabel:
      language === 'hi'
        ? SCHEME_CATEGORY_LABELS_HI[category] || localizedFallback?.categoryLabel || scheme.category
        : scheme.categoryLabel || localizedFallback?.categoryLabel || scheme.category,
    approvalStatus: scheme.approvalStatus || 'owner_approved',
    ownerApprovedAt: scheme.ownerApprovedAt ?? localizedFallback?.ownerApprovedAt ?? '2026-01-01',
    coverageScope:
      language === 'hi'
        ? localizedFallback?.coverageScope || scheme.coverageScope || 'सहायता और मार्गदर्शन'
        : scheme.coverageScope || localizedFallback?.coverageScope || 'Assistance Consultation',
    targetBeneficiaries:
      language === 'hi'
        ? localizedFallback?.targetBeneficiaries || scheme.targetBeneficiaries || scheme.beneficiaryType || 'पात्र नागरिक'
        : scheme.targetBeneficiaries || scheme.beneficiaryType || localizedFallback?.targetBeneficiaries || 'Eligible citizens',
    regionScope:
      language === 'hi'
        ? localizedFallback?.regionScope || scheme.regionScope || 'अखिल भारतीय'
        : scheme.regionScope || localizedFallback?.regionScope || 'All India',
    indicativeBenefitCapInr:
      scheme.indicativeBenefitCapInr ??
      scheme.coverageAmount ??
      localizedFallback?.indicativeBenefitCapInr ??
      0,
    assistanceType:
      language === 'hi'
        ? localizedFallback?.assistanceType || scheme.assistanceType || 'मार्गदर्शन और दस्तावेज़ सहायता'
        : scheme.assistanceType || localizedFallback?.assistanceType || 'Guidance and Facilitation',
    summary:
      language === 'hi'
        ? localizedFallback?.summary || scheme.summary || fallbackSummary
        : scheme.summary || fallbackSummary || localizedFallback?.summary || '',
    eligibilityCriteria:
      language === 'hi' && localizedFallback?.eligibilityCriteria.length
        ? localizedFallback.eligibilityCriteria
        : scheme.eligibilityCriteria?.length
          ? scheme.eligibilityCriteria
          : scheme.featuresEn?.length
            ? scheme.featuresEn
            : localizedFallback?.eligibilityCriteria ?? [],
    requiredDocuments:
      language === 'hi' && localizedFallback?.requiredDocuments.length
        ? localizedFallback.requiredDocuments
        : scheme.requiredDocuments?.length && language !== 'hi'
          ? scheme.requiredDocuments
          : localizedFallback?.requiredDocuments ??
            (language === 'hi' ? ['पहचान प्रमाण', 'पता प्रमाण'] : ['Identity Proof', 'Address Proof']),
    importantDisclosures:
      language === 'hi' && localizedFallback?.importantDisclosures.length
        ? localizedFallback.importantDisclosures
        : scheme.importantDisclosures?.length && language !== 'hi'
          ? scheme.importantDisclosures
          : localizedFallback?.importantDisclosures ?? [
              language === 'hi'
                ? 'Swasth Bharat Yojna एक स्वतंत्र गैर-सरकारी सहायता मंच है।'
                : 'Swasth Bharat Yojna is an independent non-governmental facilitator.',
            ],
    isDemoData: true,
  };
}

