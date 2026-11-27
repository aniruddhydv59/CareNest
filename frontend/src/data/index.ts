export { SIMULATION_CONFIG } from './simulationMetadata';
export type { SimulationConfig } from './simulationMetadata';

export {
  INSURANCE_PLAN_CATEGORIES,
  MOCK_INSURANCE_PLANS,
  getPlanById,
} from './mockPlans';
export type { InsurancePlanCategory, MockInsurancePlan } from './mockPlans';

export {
  HEALTH_SCHEME_CATEGORIES,
  MOCK_HEALTH_SCHEMES,
  getOwnerApprovedSchemeById,
  getOwnerApprovedSchemes,
} from './mockSchemes';
export type { HealthSchemeCategory, MockHealthScheme } from './mockSchemes';

export { FAQ_CATEGORIES, MOCK_FAQS } from './mockFaqs';
export type { FaqCategory, FaqItem } from './mockFaqs';

export { LEGAL_DOCUMENTS, getLegalDocumentBySlug } from './legalDocuments';
export type {
  LegalDocument,
  LegalDocumentSection,
  LegalDocumentSlug,
} from './legalDocuments';
export { PUBLIC_SITE_COPY } from './publicSiteCopy';
export type { PublicSiteLocaleCopy } from './publicSiteCopy';
export {
  FAQ_CATEGORY_LABELS_HI,
  PLAN_CATEGORY_LABELS_HI,
  SCHEME_CATEGORY_LABELS_HI,
  localizeFaq,
  localizeLegalDocument,
  localizePlan,
  localizeScheme,
} from './publicCatalogHi';
