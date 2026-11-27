import type { SupportedLanguage } from '@/context';
import { MEMBER_VERIFICATION_FEE_INR, VERIFICATION_DEADLINE_DAYS } from '@/constants';
import { formatInrCurrency } from '@/utils';

export interface PublicPagesLocaleCopy {
  readonly common: {
    readonly home: string;
    readonly viewDetails: string;
    readonly compare: string;
    readonly sumInsured: string;
    readonly indicativePerYear: string;
    readonly resetFilters: string;
  };
  readonly home: {
    readonly pageTitle: string;
    readonly badgeIndependent: string;
    readonly badgeNonGov: string;
    readonly heroTitle: string;
    readonly heroSubtitle: string;
    readonly explorePlansCta: string;
    readonly browseSchemesCta: string;
    readonly comparePlansCta: string;
    readonly baselineEyebrow: string;
    readonly baselineTitle: string;
    readonly feeLabel: string;
    readonly feeSub: string;
    readonly windowLabel: string;
    readonly windowValue: string;
    readonly windowSub: string;
    readonly howItWorksLink: string;
    readonly workflowEyebrow: string;
    readonly workflowTitle: string;
    readonly workflowDesc: string;
    readonly workflowLink: string;
    readonly stepPrefix: string;
    readonly workflowSteps: readonly { readonly step: string; readonly title: string; readonly description: string }[];
    readonly plansEyebrow: string;
    readonly plansTitle: string;
    readonly plansDesc: string;
    readonly viewAllPlans: (count: number) => string;
    readonly schemesEyebrow: string;
    readonly schemesTitle: string;
    readonly schemesDesc: string;
    readonly browseAllSchemes: string;
    readonly ownerApprovedBadge: string;
    readonly benefitCapLabel: string;
    readonly reviewSchemeCta: string;
    readonly hospitalBadge: string;
    readonly hospitalTitle: string;
    readonly hospitalDesc: string;
    readonly hospitalCta: string;
    readonly faqBadge: string;
    readonly faqTitle: string;
    readonly faqDesc: string;
    readonly faqCta: string;
    readonly contactCta: string;
    readonly commitmentsTitle: string;
    readonly commitmentsDesc: string;
    readonly commitments: readonly { readonly title: string; readonly detail: string }[];
    readonly legalAlertTitle: string;
    readonly legalAlertPrefix: string;
    readonly legalAlertComma: string;
    readonly legalAlertAnd: string;
  };
  readonly about: {
    readonly pageTitle: string;
    readonly breadcrumb: string;
    readonly eyebrow: string;
    readonly title: string;
    readonly description: string;
    readonly badges: readonly [string, string, string];
    readonly intro: string;
    readonly disclosureTitle: string;
    readonly providesTitle: string;
    readonly providesItems: readonly string[];
    readonly notTitle: string;
    readonly notItems: readonly string[];
    readonly architectureTitle: string;
    readonly architectureDesc: string;
    readonly portals: readonly { readonly portal: string; readonly scope: string; readonly summary: string }[];
    readonly ctaTitle: string;
    readonly ctaDesc: string;
    readonly ctaHowItWorks: string;
    readonly ctaDisclaimer: string;
  };
  readonly howItWorks: {
    readonly pageTitle: string;
    readonly breadcrumb: string;
    readonly eyebrow: string;
    readonly title: string;
    readonly description: string;
    readonly badges: readonly [string, string, string];
    readonly stepsTitle: string;
    readonly stepsDesc: string;
    readonly steps: readonly { readonly number: string; readonly title: string; readonly description: string }[];
    readonly feeVsPremiumTitle: string;
    readonly feeVsPremiumDesc: string;
    readonly feeBadge: string;
    readonly feeOneTime: string;
    readonly feeCardTitle: string;
    readonly feeBullets: readonly string[];
    readonly premiumBadge: string;
    readonly premiumChargeLabel: string;
    readonly premiumCardTitle: string;
    readonly premiumBullets: readonly string[];
    readonly commsAlertTitle: string;
    readonly ctaTitle: string;
    readonly ctaDesc: string;
    readonly ctaExplorePlans: string;
    readonly ctaRefundPolicy: string;
  };
  readonly plans: {
    readonly pageTitle: string;
    readonly breadcrumb: string;
    readonly eyebrow: string;
    readonly title: string;
    readonly description: string;
    readonly searchLabel: string;
    readonly searchPlaceholder: string;
    readonly categoryLabel: string;
    readonly sortLabel: string;
    readonly sortOptions: readonly { readonly value: 'premium_asc' | 'premium_desc' | 'sum_desc'; readonly label: string }[];
    readonly showingCount: (count: number) => string;
    readonly compareLimitNotice: string;
    readonly compareSelected: (count: number) => string;
    readonly emptyTitle: string;
    readonly emptyDesc: string;
    readonly waitingPeriodLabel: string;
    readonly monthsUnit: (n: number) => string;
    readonly copayLabel: string;
    readonly selectedForCompare: string;
    readonly addToCompare: string;
    readonly disclosureTitle: string;
    readonly notFoundTitle: string;
    readonly notFoundPageTitle: string;
    readonly notFoundDesc: string;
    readonly backToPlans: string;
    readonly requestedIdLabel: string;
    readonly compareWithAnother: string;
    readonly allPlans: string;
    readonly overviewTab: string;
    readonly highlightsTab: string;
    readonly exclusionsTab: string;
    readonly eligibilityLabel: string;
    readonly roomRentLabel: string;
    readonly prePostLabel: string;
    readonly daysLabel: (pre: number, post: number) => string;
    readonly fixedBenefitNa: string;
    readonly dayCareLabel: string;
    readonly annualCheckupLabel: string;
    readonly included: string;
    readonly notIncluded: string;
    readonly notApplicable: string;
    readonly underwritingNotesHeading: string;
    readonly feeReminderTitle: string;
  };
  readonly compare: {
    readonly pageTitle: string;
    readonly breadcrumb: string;
    readonly eyebrow: string;
    readonly title: string;
    readonly description: string;
    readonly selectedLabel: (count: number, max: number) => string;
    readonly addPlanLabel: string;
    readonly addPlanPlaceholder: string;
    readonly allPlansAdded: string;
    readonly removePlan: string;
    readonly attributeHeading: string;
    readonly viewDetails: string;
    readonly rows: {
      readonly category: string;
      readonly provider: string;
      readonly sumInsured: string;
      readonly premium: string;
      readonly perYear: string;
      readonly waitingPeriod: string;
      readonly months: string;
      readonly roomRent: string;
      readonly prePost: string;
      readonly dayCare: string;
      readonly annualCheckup: string;
      readonly copay: string;
      readonly copayZero: string;
      readonly eligibility: string;
      readonly included: string;
      readonly notIncluded: string;
      readonly notApplicable: string;
      readonly fixedBenefitNa: string;
    };
    readonly disclosureTitle: string;
  };
  readonly schemes: {
    readonly pageTitle: string;
    readonly breadcrumb: string;
    readonly eyebrow: string;
    readonly title: string;
    readonly description: string;
    readonly searchLabel: string;
    readonly searchPlaceholder: string;
    readonly categoryLabel: string;
    readonly showingCount: (count: number) => string;
    readonly ownerApprovedBadge: string;
    readonly emptyTitle: string;
    readonly emptyDesc: string;
    readonly targetBeneficiariesLabel: string;
    readonly benefitCapLabel: string;
    readonly viewSchemeDetails: string;
    readonly governanceAlertTitle: string;
    readonly notFoundPageTitle: string;
    readonly notFoundTitle: string;
    readonly notFoundDesc: string;
    readonly backToApprovedSchemes: string;
    readonly allApprovedSchemes: string;
    readonly coverageScopeLabel: string;
    readonly regionScopeLabel: string;
    readonly assistanceTypeLabel: string;
    readonly eligibilityHeading: string;
    readonly requiredDocsHeading: string;
    readonly disclosuresHeading: string;
    readonly prepareTitle: string;
    readonly prepareDesc: string;
    readonly goToCitizenLogin: string;
  };
  readonly contact: {
    readonly pageTitle: string;
    readonly breadcrumb: string;
    readonly eyebrow: string;
    readonly title: string;
    readonly description: string;
    readonly successTitle: string;
    readonly successDesc: (name: string, refId: string) => string;
    readonly successNotice: string;
    readonly sendAnother: string;
    readonly browseFaqs: string;
    readonly formTitle: string;
    readonly formNotice: string;
    readonly fullNameLabel: string;
    readonly fullNamePlaceholder: string;
    readonly emailLabel: string;
    readonly emailPlaceholder: string;
    readonly mobileLabel: string;
    readonly optionalText: string;
    readonly mobilePlaceholder: string;
    readonly mobileHint: string;
    readonly topicLabel: string;
    readonly topics: readonly { readonly value: 'plans' | 'schemes' | 'verification' | 'security_compliance' | 'general'; readonly label: string }[];
    readonly messageLabel: string;
    readonly messagePlaceholder: string;
    readonly messageHint: string;
    readonly ackLabel: string;
    readonly ackDesc: string;
    readonly submitButton: string;
    readonly clearButton: string;
    readonly supportDeskTitle: string;
    readonly supportEmailLabel: string;
    readonly hoursLabel: string;
    readonly hoursValue: string;
    readonly selfServiceTitle: string;
    readonly readFaqs: string;
    readonly refundPolicyLink: string;
    readonly securityLink: string;
    readonly emergencyAlertTitle: string;
    readonly emergencyAlertBody: string;
    readonly errors: {
      readonly fullNameMin: string;
      readonly emailInvalid: string;
      readonly mobileInvalid: string;
      readonly topicRequired: string;
      readonly messageMin: string;
      readonly messageMax: string;
      readonly ackRequired: string;
    };
  };
  readonly faqs: {
    readonly pageTitle: string;
    readonly breadcrumb: string;
    readonly eyebrow: string;
    readonly title: string;
    readonly description: string;
    readonly searchLabel: string;
    readonly searchPlaceholder: string;
    readonly topicFilterAria: string;
    readonly showingPrefix: string;
    readonly showingSuffix: string;
    readonly expandAll: string;
    readonly collapseAll: string;
    readonly emptyTitle: string;
    readonly emptyDesc: string;
    readonly stillHaveQuestionTitle: string;
    readonly stillHaveQuestionDesc: string;
    readonly contactUs: string;
    readonly platformDisclaimer: string;
  };
}

export const PUBLIC_PAGES_COPY: Record<SupportedLanguage, PublicPagesLocaleCopy> = {
  en: {
    common: {
      home: 'Home',
      viewDetails: 'View Details',
      compare: 'Compare',
      sumInsured: 'Sum Insured',
      indicativePerYear: 'Indicative / Yr',
      resetFilters: 'Reset Filters',
    },
    home: {
      pageTitle: 'Independent Healthcare & Insurance Assistance',
      badgeIndependent: 'Independent Healthcare Assistance',
      badgeNonGov: 'Non-Government Platform',
      heroTitle: 'Clear, Structured Healthcare & Insurance Assistance for Indian Families',
      heroSubtitle:
        'Compare illustrative health insurance plans, explore verified owner-approved health schemes, and understand every verification requirement upfront—with plain-language disclosures and zero hidden promises.',
      explorePlansCta: 'Explore Insurance Plans',
      browseSchemesCta: 'Browse Health Schemes',
      comparePlansCta: 'Compare Plans',
      baselineEyebrow: 'Transparent Verification Baseline',
      baselineTitle: 'What to Know Before You Apply',
      feeLabel: 'Profile Verification Fee',
      feeSub: 'One-time workflow fee; separate from insurance premiums',
      windowLabel: 'Profile Verification Window',
      windowValue: `${VERIFICATION_DEADLINE_DAYS}-Day`,
      windowSub: 'From successful registration verification payment',
      howItWorksLink: 'Read the full How It Works guide',
      workflowEyebrow: 'Simple Guided Process',
      workflowTitle: 'How CareNest Works',
      workflowDesc:
        'A structured, step-by-step assistance pathway designed for clarity across household members.',
      workflowLink: 'Detailed Walkthrough',
      stepPrefix: 'STEP',
      workflowSteps: [
        {
          step: '01',
          title: 'Explore Plans & Approved Schemes',
          description:
            'Review illustrative health-plan summaries, compare benefits side by side, and inspect strictly owner-approved health schemes.',
        },
        {
          step: '02',
          title: `Complete ${formatInrCurrency(MEMBER_VERIFICATION_FEE_INR)} Profile Verification`,
          description: `Organize household details (self, spouse, child, parent) and finish profile verification within ${VERIFICATION_DEADLINE_DAYS} days of registration payment.`,
        },
        {
          step: '03',
          title: 'Track Applications Transparently',
          description:
            'Follow structured document checklists and review timelines without misleading approval or cashless guarantees.',
        },
      ],
      plansEyebrow: 'Informational Catalogue',
      plansTitle: 'Illustrative Insurance Plans',
      plansDesc:
        'Compare sample coverage profiles side by side. Figures are illustrative demo records—not live insurer quotes.',
      viewAllPlans: (count) => `View All ${count} Plans`,
      schemesEyebrow: 'Owner-Approved Gate',
      schemesTitle: 'Verified Health Schemes',
      schemesDesc:
        'Only schemes verified and marked owner-approved are presented here. Unapproved drafts are strictly excluded.',
      browseAllSchemes: 'Browse All Approved Schemes',
      ownerApprovedBadge: 'Owner-Approved (Demo)',
      benefitCapLabel: 'Indicative Benefit Cap:',
      reviewSchemeCta: 'Review Eligibility & Documents',
      hospitalBadge: 'Verified Directory',
      hospitalTitle: 'Verified Hospital Finder',
      hospitalDesc:
        'Search verified hospital records by State → District → 6-digit PIN Code or Hospital Name. CareNest never automatically labels listed hospitals as cashless or insurer-network.',
      hospitalCta: 'Search Verified Hospitals',
      faqBadge: 'Plain-Language Help',
      faqTitle: 'Questions About Fees, Deadlines, or Cards?',
      faqDesc:
        'Read our structured FAQs covering the ₹50 verification workflow, 30-day window, and conditional insurance card rules, or send a simulated inquiry via Contact Us.',
      faqCta: 'Browse FAQs',
      contactCta: 'Contact Us',
      commitmentsTitle: 'Platform Independence & Compliance Commitments',
      commitmentsDesc: 'Core governance principles reflected across every CareNest workflow.',
      commitments: [
        {
          title: 'Independent & Non-Government',
          detail:
            'CareNest is not affiliated with, endorsed by, or acting on behalf of any government authority or public agency.',
        },
        {
          title: 'Clear Verification Fee Boundary',
          detail:
            'The ₹50 one-time Member Profile Verification workflow is strictly separate from insurance premium payments.',
        },
        {
          title: 'Owner-Approved Schemes Only',
          detail: 'Scheme records must be verified and owner-approved before being represented as active.',
        },
        {
          title: 'Conditional Card Issuance',
          detail:
            'Insurance card issuance is conditional on required underwriting, insurer approval, and actual policy issuance/activation.',
        },
      ],
      legalAlertTitle: 'Review Full Legal & Security Disclosures',
      legalAlertPrefix: 'CareNest publishes complete plain-language policies covering',
      legalAlertComma: ',',
      legalAlertAnd: ', and',
    },
    about: {
      pageTitle: 'About Us',
      breadcrumb: 'About Us',
      eyebrow: 'Who We Are',
      title: 'About CareNest',
      description:
        'An independent healthcare and insurance assistance platform built around clinical clarity, honest disclosures, and structured family support.',
      badges: ['Independent Platform', 'Non-Government', 'WCAG 2.2 AA Focused'],
      intro:
        'Navigating health coverage, family documentation, and eligibility checklists can feel overwhelming—especially when fee structures, waiting periods, and hospital rules are buried in fine print. CareNest organizes these workflows into calm, accessible steps so families know exactly what is required and what is not guaranteed before they proceed.',
      disclosureTitle: 'Independence & Non-Affiliation Disclosure',
      providesTitle: 'What CareNest Provides',
      providesItems: [
        'Provides clear, side-by-side informational comparison of illustrative health coverage options.',
        'Presents only verified and owner-approved health schemes with plain-language document checklists.',
        'Guides families through structured Member Profile Verification (self, spouse, child, parent).',
        'Enforces strict portal separation across Public, Citizen, Admin, and Super Admin workflows.',
      ],
      notTitle: 'Explicit Boundaries (What CareNest Is Not)',
      notItems: [
        'Not a government portal, ministry, statutory authority, or public insurance agency.',
        'Not an insurance company or underwriter; does not guarantee approval, coverage, or claim settlement.',
        'Never bundles the ₹50 Member Profile Verification fee as an insurance premium.',
        'Never automatically labels listed hospitals as cashless or part of an insurer network.',
      ],
      architectureTitle: 'Governance & Role-Isolated Architecture',
      architectureDesc:
        'Every user role operates inside a dedicated interface boundary with least-privilege scope.',
      portals: [
        {
          portal: 'Public Website & Legal',
          scope: '/ and /legal/*',
          summary:
            'Open informational browsing, plan comparison, owner-approved schemes, FAQs, and disclosures.',
        },
        {
          portal: 'Citizen Portal',
          scope: '/auth/* & /dashboard/*',
          summary:
            'Household profiles, ₹50 profile verification workflow, documents, and application tracking.',
        },
        {
          portal: 'Admin Portal',
          scope: '/admin/*',
          summary: 'Separate staff login scoped strictly to assigned District + Scheme combinations.',
        },
        {
          portal: 'Super Admin Portal',
          scope: '/super-admin/*',
          summary:
            'Isolated platform governance for admin directory, assignments, platform settings, and audit logs.',
        },
      ],
      ctaTitle: 'Explore Our Workflow or Legal Disclosures',
      ctaDesc:
        'Understand how ₹50 verification works or read our complete legal documentation.',
      ctaHowItWorks: 'How It Works',
      ctaDisclaimer: 'Read Disclaimer',
    },
    howItWorks: {
      pageTitle: 'How It Works',
      breadcrumb: 'How It Works',
      eyebrow: 'Step-by-Step Guide',
      title: 'How CareNest Works',
      description: `Understand the end-to-end citizen assistance lifecycle, the ${formatInrCurrency(MEMBER_VERIFICATION_FEE_INR)} Member Profile Verification fee, and the ${VERIFICATION_DEADLINE_DAYS}-day completion window.`,
      badges: [
        `${formatInrCurrency(MEMBER_VERIFICATION_FEE_INR)} One-Time Verification Fee`,
        `${VERIFICATION_DEADLINE_DAYS}-Day Completion Window`,
        'Essential Comms Only (OTP · Payment · Security)',
      ],
      stepsTitle: '5-Step Assistance Lifecycle',
      stepsDesc: 'Each stage is designed for transparent expectations with zero hidden approvals.',
      steps: [
        {
          number: '1',
          title: 'Browse Illustrative Plans & Owner-Approved Schemes',
          description:
            'Start on the public website to compare health plan features, review waiting periods, and inspect only owner-approved health schemes.',
        },
        {
          number: '2',
          title: 'Create Citizen Profile & Family Roster',
          description:
            'Register with a 10-digit mobile number (simulated OTP in frontend mode) and add household members strictly under Self, Spouse, Child, or Parent.',
        },
        {
          number: '3',
          title: `Pay One-Time ${formatInrCurrency(MEMBER_VERIFICATION_FEE_INR)} Profile Verification Fee`,
          description:
            'Initiate the Member Profile Verification workflow. This one-time fee covers profile verification administration and is strictly separate from any insurance premium.',
        },
        {
          number: '4',
          title: `Complete Verification Within ${VERIFICATION_DEADLINE_DAYS} Days`,
          description: `Upload required identity and address documents within ${VERIFICATION_DEADLINE_DAYS} days of successful registration payment so an assigned district admin can review your profile.`,
        },
        {
          number: '5',
          title: 'Submit Scheme Applications & Conditional Cards',
          description:
            'Once verified, prepare scheme applications with clear checklists. Insurance cards are issued only after required underwriting, insurer approval, and actual policy activation.',
        },
      ],
      feeVsPremiumTitle: `${formatInrCurrency(MEMBER_VERIFICATION_FEE_INR)} Verification Fee vs. Insurance Premiums`,
      feeVsPremiumDesc:
        'CareNest strictly separates platform profile verification from insurance policy purchase.',
      feeBadge: 'CareNest Workflow Fee',
      feeOneTime: `${formatInrCurrency(MEMBER_VERIFICATION_FEE_INR)} One-Time`,
      feeCardTitle: 'Member Profile Verification Fee',
      feeBullets: [
        'Covers household identity and document readiness review.',
        `Triggers the ${VERIFICATION_DEADLINE_DAYS}-day verification completion window.`,
        'Does not purchase insurance, bind coverage, or issue an insurance card.',
      ],
      premiumBadge: 'Insurer Policy Charge',
      premiumChargeLabel: 'Set by Insurer',
      premiumCardTitle: 'Insurance Premiums & Policy Activation',
      premiumBullets: [
        'Determined solely by insurer underwriting, age, sum insured, and policy terms.',
        'Paid directly toward an approved insurance policy—never bundled with ₹50.',
        'Refunds follow insurer free-look rules, separate from CareNest’s verification fee policy.',
      ],
      commsAlertTitle: 'Essential Communications Boundary',
      ctaTitle: 'Ready to Compare Options?',
      ctaDesc:
        'Inspect illustrative insurance plans or review our Refund & Cancellation Policy.',
      ctaExplorePlans: 'Explore Plans',
      ctaRefundPolicy: 'Refund Policy',
    },
    plans: {
      pageTitle: 'Insurance Plans',
      breadcrumb: 'Insurance Plans',
      eyebrow: 'Illustrative Catalogue',
      title: 'Health Insurance Plans',
      description:
        'Explore illustrative coverage options, compare benefits side by side, and review underwriting disclosures upfront.',
      searchLabel: 'Search Plans',
      searchPlaceholder: 'Search by plan name, code, or summary...',
      categoryLabel: 'Category',
      sortLabel: 'Sort By',
      sortOptions: [
        { value: 'premium_asc', label: 'Indicative Premium: Low to High' },
        { value: 'premium_desc', label: 'Indicative Premium: High to Low' },
        { value: 'sum_desc', label: 'Sum Insured: High to Low' },
      ],
      showingCount: (count) => `Showing ${count} illustrative plan(s)`,
      compareLimitNotice: 'Maximum 3 plans can be compared at once.',
      compareSelected: (count) => `Compare Selected (${count})`,
      emptyTitle: 'No matching plans found',
      emptyDesc: 'Try adjusting your search keywords or selecting All Categories.',
      waitingPeriodLabel: 'Waiting Period',
      monthsUnit: (n) => `${n} months`,
      copayLabel: 'Co-pay',
      selectedForCompare: 'Selected',
      addToCompare: 'Add to Compare',
      disclosureTitle: 'Important Underwriting Disclosure',
      notFoundTitle: 'Insurance Plan Not Found',
      notFoundPageTitle: 'Plan Not Found',
      notFoundDesc: 'The requested illustrative plan ID does not exist in the CareNest catalogue.',
      backToPlans: 'Back to Insurance Plans',
      requestedIdLabel: 'Requested planId:',
      compareWithAnother: 'Compare with Another Plan',
      allPlans: 'All Plans',
      overviewTab: 'Coverage Overview',
      highlightsTab: 'Key Highlights',
      exclusionsTab: 'Exclusions & Waiting Period',
      eligibilityLabel: 'Indicative Eligibility',
      roomRentLabel: 'Room Rent Rule',
      prePostLabel: 'Pre / Post Hospitalization',
      daysLabel: (pre, post) => `${pre} days / ${post} days`,
      fixedBenefitNa: 'Fixed-benefit (N/A)',
      dayCareLabel: 'Day-Care Procedures',
      annualCheckupLabel: 'Annual Check-up',
      included: 'Included',
      notIncluded: 'Not included',
      notApplicable: 'Not applicable',
      underwritingNotesHeading: 'Underwriting & Issuance Notes',
      feeReminderTitle: 'Verification Fee vs. Premium Reminder',
    },
    compare: {
      pageTitle: 'Compare Plans',
      breadcrumb: 'Compare Plans',
      eyebrow: 'Side-by-Side Comparison',
      title: 'Compare Insurance Plans',
      description:
        'Compare up to 3 illustrative plans across sum insured, indicative premium, waiting period, and co-pay disclosures.',
      selectedLabel: (count, max) => `Comparing ${count} of ${max} plans`,
      addPlanLabel: 'Add Plan to Compare',
      addPlanPlaceholder: 'Select another plan...',
      allPlansAdded: 'Maximum 3 plans selected',
      removePlan: 'Remove',
      attributeHeading: 'Plan Attribute',
      viewDetails: 'View Details',
      rows: {
        category: 'Category',
        provider: 'Illustrative Provider',
        sumInsured: 'Sum Insured',
        premium: 'Indicative Annual Premium',
        perYear: '/ year',
        waitingPeriod: 'Waiting Period',
        months: 'months',
        roomRent: 'Room Rent Rule',
        prePost: 'Pre / Post Hospitalization',
        dayCare: 'Day-Care Procedures',
        annualCheckup: 'Annual Preventive Check-up',
        copay: 'Co-pay Disclosure',
        copayZero: '0% (Illustrative)',
        eligibility: 'Indicative Eligibility',
        included: 'Included',
        notIncluded: 'Not included',
        notApplicable: 'Not applicable',
        fixedBenefitNa: 'Fixed-benefit (N/A)',
      },
      disclosureTitle: 'Illustrative Comparison Notice',
    },
    schemes: {
      pageTitle: 'Health Schemes',
      breadcrumb: 'Health Schemes',
      eyebrow: 'Owner-Approved Schemes Only',
      title: 'Verified Health Schemes',
      description:
        'Browse illustrative health assistance schemes that have completed verification and explicit owner approval. Unapproved drafts and pending records are excluded.',
      searchLabel: 'Search Schemes',
      searchPlaceholder: 'Search by scheme name, code, or beneficiary...',
      categoryLabel: 'Category',
      showingCount: (count) => `Showing ${count} owner-approved scheme(s)`,
      ownerApprovedBadge: 'Owner-Approved (Demo)',
      emptyTitle: 'No matching owner-approved schemes',
      emptyDesc: 'Try another keyword or clear your category filter.',
      targetBeneficiariesLabel: 'Target Beneficiaries',
      benefitCapLabel: 'Indicative Benefit Cap',
      viewSchemeDetails: 'View Scheme Details',
      governanceAlertTitle: 'Owner-Approval Publication Gate',
      notFoundPageTitle: 'Scheme Not Available',
      notFoundTitle: 'Health Scheme Not Available',
      notFoundDesc:
        'The requested scheme ID either does not exist or has not received owner approval for public publication.',
      backToApprovedSchemes: 'Back to Approved Schemes',
      allApprovedSchemes: 'All Approved Schemes',
      coverageScopeLabel: 'Coverage Scope',
      regionScopeLabel: 'Region Scope',
      assistanceTypeLabel: 'Assistance Type',
      eligibilityHeading: 'Illustrative Eligibility Criteria',
      requiredDocsHeading: 'Required Supporting Documents',
      disclosuresHeading: 'Important Disclosures',
      prepareTitle: 'Prepare Your Household Verification Profile',
      prepareDesc:
        'Register or sign in to the Citizen Portal to organize family members and required documents.',
      goToCitizenLogin: 'Open Citizen Portal',
    },
    contact: {
      pageTitle: 'Contact Us',
      breadcrumb: 'Contact Us',
      eyebrow: 'Assistance & Inquiries',
      title: 'Contact CareNest',
      description:
        'Submit a client-side validated inquiry about our platform workflow, disclosures, or verification rules.',
      successTitle: 'Simulated Inquiry Recorded Locally',
      successDesc: (name, refId) => `Thank you, ${name}. Demo reference ID: ${refId}.`,
      successNotice:
        'Frontend-Only Simulation Mode: No email, SMS, or backend support ticket was transmitted. Reset the form to test another submission.',
      sendAnother: 'Send Another Simulated Inquiry',
      browseFaqs: 'Browse FAQs',
      formTitle: 'Send an Inquiry (Client-Side Simulation)',
      formNotice: 'Do not enter sensitive identity numbers or live medical/financial details.',
      fullNameLabel: 'Full Name',
      fullNamePlaceholder: 'e.g., Ananya Sharma',
      emailLabel: 'Email Address',
      emailPlaceholder: 'e.g., ananya@example.com',
      mobileLabel: 'Mobile Number',
      optionalText: 'Optional',
      mobilePlaceholder: '10-digit Indian mobile',
      mobileHint: 'Optional — validated client-side only; no SMS/OTP sent.',
      topicLabel: 'Inquiry Topic',
      topics: [
        { value: 'plans', label: 'Insurance Plans & Comparison' },
        { value: 'schemes', label: 'Owner-Approved Health Schemes' },
        { value: 'verification', label: '₹50 Profile Verification & 30-Day Window' },
        { value: 'security_compliance', label: 'Security, Privacy & Compliance' },
        { value: 'general', label: 'General Platform Question' },
      ],
      messageLabel: 'Message',
      messagePlaceholder:
        'Describe your question about plans, owner-approved schemes, or verification rules...',
      messageHint: 'Minimum 15 characters; validated locally via Zod.',
      ackLabel: 'I understand this form runs in Frontend-Only Simulation Mode.',
      ackDesc: 'No real message or personal data is sent to any external server.',
      submitButton: 'Submit Simulated Inquiry',
      clearButton: 'Clear Form',
      supportDeskTitle: 'Illustrative Support Desk',
      supportEmailLabel: 'Demo Support Email',
      hoursLabel: 'Illustrative Hours',
      hoursValue: 'Monday–Saturday, 9:00 AM – 6:00 PM IST',
      selfServiceTitle: 'Quick Self-Service',
      readFaqs: 'Read Frequently Asked Questions',
      refundPolicyLink: '₹50 Verification Fee & Refund Policy',
      securityLink: 'Security & Responsible Reporting',
      emergencyAlertTitle: 'No Emergency Medical Dispatch',
      emergencyAlertBody:
        'CareNest is not an emergency medical service. For medical emergencies, contact local emergency services immediately.',
      errors: {
        fullNameMin: 'Enter your full name (at least 2 characters).',
        emailInvalid: 'Enter a valid email address.',
        mobileInvalid: 'If provided, enter a valid 10-digit Indian mobile number.',
        topicRequired: 'Select an inquiry topic.',
        messageMin: 'Please provide at least 15 characters describing your question.',
        messageMax: 'Message must be 1,000 characters or fewer.',
        ackRequired: 'Please confirm you understand this is a frontend-only simulated inquiry form.',
      },
    },
    faqs: {
      pageTitle: 'Frequently Asked Questions',
      breadcrumb: 'FAQs',
      eyebrow: 'Plain-Language Answers',
      title: 'Frequently Asked Questions',
      description:
        'Clear answers on platform independence, the ₹50 Member Profile Verification fee, 30-day deadline, owner-approved schemes, and conditional insurance cards.',
      searchLabel: 'Search FAQs',
      searchPlaceholder: 'Type a keyword (e.g., ₹50, 30 days, cashless, card, owner-approved)...',
      topicFilterAria: 'Filter FAQs by topic',
      showingPrefix: 'Showing',
      showingSuffix: 'questions',
      expandAll: 'Expand All',
      collapseAll: 'Collapse All',
      emptyTitle: 'No matching questions found',
      emptyDesc: 'Try another keyword or clear your topic filter.',
      stillHaveQuestionTitle: 'Still Have a Question?',
      stillHaveQuestionDesc:
        'Send a simulated inquiry through Contact Us or review our Legal & Compliance pages.',
      contactUs: 'Contact Us',
      platformDisclaimer: 'Platform Disclaimer',
    },
  },
  hi: {
    common: {
      home: 'होम',
      viewDetails: 'विवरण देखें',
      compare: 'तुलना करें',
      sumInsured: 'बीमा राशि',
      indicativePerYear: 'सांकेतिक / वर्ष',
      resetFilters: 'फ़िल्टर रीसेट करें',
    },
    home: {
      pageTitle: 'स्वतंत्र स्वास्थ्य देखभाल और बीमा सहायता',
      badgeIndependent: 'स्वतंत्र स्वास्थ्य सेवा सहायता',
      badgeNonGov: 'गैर-सरकारी प्लेटफ़ॉर्म',
      heroTitle: 'भारतीय परिवारों के लिए स्पष्ट और व्यवस्थित स्वास्थ्य एवं बीमा सहायता',
      heroSubtitle:
        'उदाहरणात्मक स्वास्थ्य बीमा प्लान की तुलना करें, केवल स्वामी-अनुमोदित स्वास्थ्य योजनाएँ देखें और हर सत्यापन नियम को पहले से समझें—सरल भाषा और शून्य छिपे वादों के साथ।',
      explorePlansCta: 'बीमा प्लान देखें',
      browseSchemesCta: 'स्वास्थ्य योजनाएँ देखें',
      comparePlansCta: 'प्लान तुलना करें',
      baselineEyebrow: 'पारदर्शी सत्यापन आधार',
      baselineTitle: 'आवेदन करने से पहले मुख्य बातें',
      feeLabel: 'प्रोफ़ाइल सत्यापन शुल्क',
      feeSub: 'एकमुश्त प्रक्रिया शुल्क; बीमा प्रीमियम से अलग',
      windowLabel: 'प्रोफ़ाइल सत्यापन अवधि',
      windowValue: `${VERIFICATION_DEADLINE_DAYS}-दिन`,
      windowSub: 'पंजीकरण सत्यापन भुगतान सफल होने से',
      howItWorksLink: 'पूरी कार्यप्रणाली गाइड पढ़ें',
      workflowEyebrow: 'सरल मार्गदर्शित प्रक्रिया',
      workflowTitle: 'CareNest कैसे काम करता है',
      workflowDesc: 'परिवार के सभी सदस्यों के लिए स्पष्टता के साथ चरण-दर-चरण सहायता मार्ग।',
      workflowLink: 'विस्तृत जानकारी',
      stepPrefix: 'चरण',
      workflowSteps: [
        {
          step: '01',
          title: 'प्लान और अनुमोदित योजनाएँ देखें',
          description:
            'उदाहरणात्मक स्वास्थ्य-प्लान सारांश देखें, लाभों की तुलना करें और केवल स्वामी-अनुमोदित स्वास्थ्य योजनाओं की जांच करें।',
        },
        {
          step: '02',
          title: `${formatInrCurrency(MEMBER_VERIFICATION_FEE_INR)} प्रोफ़ाइल सत्यापन पूरा करें`,
          description: `परिवार का विवरण (स्वयं, जीवनसाथी, बच्चा, माता-पिता) व्यवस्थित करें और भुगतान के ${VERIFICATION_DEADLINE_DAYS} दिनों के भीतर सत्यापन पूरा करें।`,
        },
        {
          step: '03',
          title: 'आवेदन की पारदर्शी निगरानी करें',
          description:
            'बिना किसी भ्रामक स्वीकृति या कैशलेस गारंटी के, संरचित दस्तावेज़ चेकलिस्ट और समीक्षा समयरेखा का पालन करें।',
        },
      ],
      plansEyebrow: 'सूचनात्मक सूची',
      plansTitle: 'उदाहरणात्मक बीमा प्लान',
      plansDesc:
        'नमूना कवरेज प्रोफ़ाइल की तुलना करें। ये केवल उदाहरणात्मक डेमो आंकड़े हैं—लाइव बीमा कोटेशन नहीं।',
      viewAllPlans: (count) => `सभी ${count} प्लान देखें`,
      schemesEyebrow: 'स्वामी-अनुमोदित नियंत्रण',
      schemesTitle: 'सत्यापित स्वास्थ्य योजनाएँ',
      schemesDesc:
        'केवल सत्यापित और स्वामी-अनुमोदित योजनाएँ ही यहाँ प्रदर्शित हैं। ड्राफ्ट या लंबित रिकॉर्ड शामिल नहीं हैं।',
      browseAllSchemes: 'सभी अनुमोदित योजनाएँ देखें',
      ownerApprovedBadge: 'स्वामी-अनुमोदित (डेमो)',
      benefitCapLabel: 'सांकेतिक लाभ सीमा:',
      reviewSchemeCta: 'पात्रता और दस्तावेज़ देखें',
      hospitalBadge: 'सत्यापित निर्देशिका',
      hospitalTitle: 'सत्यापित अस्पताल खोजक',
      hospitalDesc:
        'राज्य → जिला → 6-अंकीय पिन कोड या अस्पताल नाम से सत्यापित अस्पताल खोजें। CareNest बिना प्रमाण के अस्पतालों को स्वतः कैशलेस या नेटवर्क नहीं बताता।',
      hospitalCta: 'सत्यापित अस्पताल खोजें',
      faqBadge: 'सरल सहायता',
      faqTitle: 'शुल्क, समयसीमा या कार्ड के बारे में प्रश्न?',
      faqDesc:
        '₹50 सत्यापन प्रक्रिया, 30-दिन की अवधि और शर्तीय बीमा कार्ड नियमों पर हमारे सामान्य प्रश्न पढ़ें या संपर्क पृष्ठ से नकली पूछताछ भेजें।',
      faqCta: 'सामान्य प्रश्न पढ़ें',
      contactCta: 'संपर्क करें',
      commitmentsTitle: 'प्लेटफ़ॉर्म स्वतंत्रता और अनुपालन प्रतिबद्धताएँ',
      commitmentsDesc: 'CareNest की प्रत्येक प्रक्रिया में लागू मुख्य गवर्नेंस सिद्धांत।',
      commitments: [
        {
          title: 'स्वतंत्र एवं गैर-सरकारी',
          detail:
            'CareNest किसी भी सरकारी प्राधिकरण या सार्वजनिक एजेंसी से संबद्ध, समर्थित या उसकी ओर से कार्यरत नहीं है।',
        },
        {
          title: 'स्पष्ट सत्यापन शुल्क सीमा',
          detail: '₹50 का एकमुश्त सदस्य प्रोफ़ाइल सत्यापन शुल्क बीमा प्रीमियम भुगतान से पूरी तरह अलग है।',
        },
        {
          title: 'केवल स्वामी-अनुमोदित योजनाएँ',
          detail: 'सक्रिय रूप में दिखाए जाने से पहले योजना रिकॉर्ड का सत्यापित और स्वामी-अनुमोदित होना आवश्यक है।',
        },
        {
          title: 'शर्तीय कार्ड जारी होना',
          detail:
            'बीमा कार्ड जारी होना आवश्यक अंडरराइटिंग, बीमाकर्ता स्वीकृति और वास्तविक पॉलिसी सक्रियण पर निर्भर करता है।',
        },
      ],
      legalAlertTitle: 'पूर्ण कानूनी और सुरक्षा प्रकटीकरण देखें',
      legalAlertPrefix: 'CareNest इन विषयों पर स्पष्ट नीतियाँ प्रकाशित करता है:',
      legalAlertComma: ',',
      legalAlertAnd: ' और',
    },
    about: {
      pageTitle: 'हमारे बारे में',
      breadcrumb: 'हमारे बारे में',
      eyebrow: 'हम कौन हैं',
      title: 'CareNest के बारे में',
      description:
        'स्पष्टता, ईमानदार प्रकटीकरण और व्यवस्थित पारिवारिक सहायता पर आधारित एक स्वतंत्र स्वास्थ्य देखभाल और बीमा सहायता प्लेटफ़ॉर्म।',
      badges: ['स्वतंत्र प्लेटफ़ॉर्म', 'गैर-सरकारी', 'WCAG 2.2 AA केंद्रित'],
      intro:
        'स्वास्थ्य कवरेज, पारिवारिक दस्तावेज़ और पात्रता चेकलिस्ट को समझना कठिन हो सकता है—विशेषकर जब शुल्क और प्रतीक्षा अवधि बारीक अक्षरों में छिपी हों। CareNest इन चरणों को सरल और सुलभ बनाता है ताकि परिवार आगे बढ़ने से पहले हर नियम को स्पष्ट रूप से जान सकें।',
      disclosureTitle: 'स्वतंत्रता और गैर-संबद्धता प्रकटीकरण',
      providesTitle: 'CareNest क्या प्रदान करता है',
      providesItems: [
        'उदाहरणात्मक स्वास्थ्य कवरेज विकल्पों की स्पष्ट, आमने-सामने सूचनात्मक तुलना।',
        'सरल दस्तावेज़ चेकलिस्ट के साथ केवल सत्यापित और स्वामी-अनुमोदित स्वास्थ्य योजनाएँ।',
        'परिवारों के लिए व्यवस्थित सदस्य प्रोफ़ाइल सत्यापन मार्गदर्शन (स्वयं, जीवनसाथी, बच्चा, माता-पिता)।',
        'सार्वजनिक, नागरिक, एडमिन और सुपर एडमिन पोर्टल के बीच सख्त पृथक्करण।',
      ],
      notTitle: 'स्पष्ट सीमाएँ (CareNest क्या नहीं है)',
      notItems: [
        'कोई सरकारी पोर्टल, मंत्रालय, वैधानिक प्राधिकरण या सार्वजनिक बीमा एजेंसी नहीं।',
        'कोई बीमा कंपनी या अंडरराइटर नहीं; स्वीकृति, कवरेज या दावा निपटान की गारंटी नहीं देता।',
        '₹50 सदस्य प्रोफ़ाइल सत्यापन शुल्क को कभी बीमा प्रीमियम के रूप में नहीं जोड़ता।',
        'सूचीबद्ध अस्पतालों को कभी भी स्वतः कैशलेस या बीमाकर्ता नेटवर्क का हिस्सा नहीं बताता।',
      ],
      architectureTitle: 'गवर्नेंस और भूमिका-पृथक आर्किटेक्चर',
      architectureDesc: 'प्रत्येक उपयोगकर्ता भूमिका न्यूनतम-विशेषाधिकार दायरे के भीतर कार्य करती है।',
      portals: [
        {
          portal: 'सार्वजनिक वेबसाइट और कानूनी पृष्ठ',
          scope: '/ और /legal/*',
          summary: 'सूचनात्मक ब्राउज़िंग, प्लान तुलना, स्वामी-अनुमोदित योजनाएँ, सामान्य प्रश्न और प्रकटीकरण।',
        },
        {
          portal: 'नागरिक पोर्टल',
          scope: '/auth/* और /dashboard/*',
          summary: 'पारिवारिक प्रोफ़ाइल, ₹50 सत्यापन प्रक्रिया, दस्तावेज़ और आवेदन ट्रैकिंग।',
        },
        {
          portal: 'एडमिन पोर्टल',
          scope: '/admin/*',
          summary: 'नियुक्त जिला + योजना संयोजन तक सीमित पृथक स्टाफ़ लॉगिन।',
        },
        {
          portal: 'सुपर एडमिन पोर्टल',
          scope: '/super-admin/*',
          summary: 'एडमिन निर्देशिका, असाइनमेंट, प्लेटफ़ॉर्म सेटिंग्स और ऑडिट लॉग्स के लिए पृथक गवर्नेंस।',
        },
      ],
      ctaTitle: 'कार्यप्रणाली या कानूनी प्रकटीकरण देखें',
      ctaDesc: 'समझें कि ₹50 सत्यापन कैसे काम करता है या हमारे पूर्ण कानूनी दस्तावेज़ पढ़ें।',
      ctaHowItWorks: 'यह कैसे काम करता है',
      ctaDisclaimer: 'अस्वीकरण पढ़ें',
    },
    howItWorks: {
      pageTitle: 'यह कैसे काम करता है',
      breadcrumb: 'यह कैसे काम करता है',
      eyebrow: 'चरण-दर-चरण मार्गदर्शिका',
      title: 'CareNest कैसे काम करता है',
      description: `नागरिक सहायता जीवनचक्र, ${formatInrCurrency(MEMBER_VERIFICATION_FEE_INR)} सदस्य प्रोफ़ाइल सत्यापन शुल्क और ${VERIFICATION_DEADLINE_DAYS}-दिन की पूर्णता अवधि को समझें।`,
      badges: [
        `${formatInrCurrency(MEMBER_VERIFICATION_FEE_INR)} एकमुश्त सत्यापन शुल्क`,
        `${VERIFICATION_DEADLINE_DAYS}-दिन की समयसीमा`,
        'केवल आवश्यक संचार (OTP · भुगतान · सुरक्षा)',
      ],
      stepsTitle: '5-चरणीय सहायता जीवनचक्र',
      stepsDesc: 'प्रत्येक चरण शून्य छिपी स्वीकृतियों के साथ पारदर्शी अपेक्षाओं के लिए बनाया गया है।',
      steps: [
        {
          number: '1',
          title: 'उदाहरणात्मक प्लान और स्वामी-अनुमोदित योजनाएँ देखें',
          description:
            'स्वास्थ्य प्लान सुविधाओं की तुलना करने, प्रतीक्षा अवधि की जांच करने और केवल स्वामी-अनुमोदित योजनाएँ देखने के लिए सार्वजनिक वेबसाइट से शुरुआत करें।',
        },
        {
          number: '2',
          title: 'नागरिक प्रोफ़ाइल और परिवार सूची बनाएँ',
          description:
            '10-अंकीय मोबाइल नंबर (फ्रंटएंड मोड में नकली OTP) से पंजीकरण करें और केवल स्वयं, जीवनसाथी, बच्चा या माता-पिता के अंतर्गत सदस्य जोड़ें।',
        },
        {
          number: '3',
          title: `एकमुश्त ${formatInrCurrency(MEMBER_VERIFICATION_FEE_INR)} प्रोफ़ाइल सत्यापन शुल्क का भुगतान करें`,
          description:
            'सदस्य प्रोफ़ाइल सत्यापन प्रक्रिया शुरू करें। यह एकमुश्त शुल्क केवल सत्यापन प्रबंधन के लिए है और किसी भी बीमा प्रीमियम से अलग है।',
        },
        {
          number: '4',
          title: `${VERIFICATION_DEADLINE_DAYS} दिनों के भीतर सत्यापन पूरा करें`,
          description: `सफल पंजीकरण भुगतान के ${VERIFICATION_DEADLINE_DAYS} दिनों के भीतर आवश्यक पहचान और पता दस्तावेज़ अपलोड करें।`,
        },
        {
          number: '5',
          title: 'योजना आवेदन और शर्तीय बीमा कार्ड',
          description:
            'सत्यापित होने के बाद स्पष्ट चेकलिस्ट के साथ योजना आवेदन तैयार करें। बीमा कार्ड केवल अंडरराइटिंग, बीमाकर्ता स्वीकृति और पॉलिसी सक्रियण के बाद जारी होते हैं।',
        },
      ],
      feeVsPremiumTitle: `${formatInrCurrency(MEMBER_VERIFICATION_FEE_INR)} सत्यापन शुल्क बनाम बीमा प्रीमियम`,
      feeVsPremiumDesc: 'CareNest प्लेटफ़ॉर्म प्रोफ़ाइल सत्यापन को बीमा पॉलिसी खरीद से पूरी तरह अलग रखता है।',
      feeBadge: 'CareNest प्रक्रिया शुल्क',
      feeOneTime: `${formatInrCurrency(MEMBER_VERIFICATION_FEE_INR)} एकमुश्त`,
      feeCardTitle: 'सदस्य प्रोफ़ाइल सत्यापन शुल्क',
      feeBullets: [
        'परिवार की पहचान और दस्तावेज़ तैयारी समीक्षा को कवर करता है।',
        `${VERIFICATION_DEADLINE_DAYS}-दिन की सत्यापन पूर्णता अवधि शुरू करता है।`,
        'इससे कोई बीमा नहीं खरीदा जाता और न ही बीमा कार्ड जारी होता है।',
      ],
      premiumBadge: 'बीमाकर्ता पॉलिसी शुल्क',
      premiumChargeLabel: 'बीमाकर्ता द्वारा निर्धारित',
      premiumCardTitle: 'बीमा प्रीमियम और पॉलिसी सक्रियण',
      premiumBullets: [
        'केवल बीमाकर्ता अंडरराइटिंग, आयु, बीमा राशि और पॉलिसी शर्तों द्वारा निर्धारित।',
        'सीधे अनुमोदित बीमा पॉलिसी के लिए भुगतान किया जाता है—₹50 के साथ कभी नहीं जोड़ा जाता।',
        'धनवापसी बीमाकर्ता के नियमों का पालन करती है, जो CareNest के सत्यापन शुल्क से अलग है।',
      ],
      commsAlertTitle: 'आवश्यक संचार सीमा',
      ctaTitle: 'विकल्पों की तुलना करने के लिए तैयार हैं?',
      ctaDesc: 'उदाहरणात्मक बीमा प्लान देखें या हमारी धनवापसी और रद्दीकरण नीति पढ़ें।',
      ctaExplorePlans: 'प्लान देखें',
      ctaRefundPolicy: 'धनवापसी नीति',
    },
    plans: {
      pageTitle: 'बीमा प्लान',
      breadcrumb: 'बीमा प्लान',
      eyebrow: 'उदाहरणात्मक सूची',
      title: 'स्वास्थ्य बीमा प्लान',
      description:
        'उदाहरणात्मक कवरेज विकल्प देखें, लाभों की तुलना करें और अंडरराइटिंग प्रकटीकरण पहले ही पढ़ें।',
      searchLabel: 'प्लान खोजें',
      searchPlaceholder: 'प्लान नाम, कोड या सारांश से खोजें...',
      categoryLabel: 'श्रेणी',
      sortLabel: 'क्रमबद्ध करें',
      sortOptions: [
        { value: 'premium_asc', label: 'सांकेतिक प्रीमियम: कम से अधिक' },
        { value: 'premium_desc', label: 'सांकेतिक प्रीमियम: अधिक से कम' },
        { value: 'sum_desc', label: 'बीमा राशि: अधिक से कम' },
      ],
      showingCount: (count) => `${count} उदाहरणात्मक प्लान दिखाए जा रहे हैं`,
      compareLimitNotice: 'एक साथ अधिकतम 3 प्लान की तुलना की जा सकती है।',
      compareSelected: (count) => `चयनित की तुलना करें (${count})`,
      emptyTitle: 'कोई मेल खाने वाला प्लान नहीं मिला',
      emptyDesc: 'अपने खोज शब्द बदलें या सभी श्रेणियाँ चुनें।',
      waitingPeriodLabel: 'प्रतीक्षा अवधि',
      monthsUnit: (n) => `${n} माह`,
      copayLabel: 'सह-भुगतान',
      selectedForCompare: 'चयनित',
      addToCompare: 'तुलना में जोड़ें',
      disclosureTitle: 'महत्वपूर्ण अंडरराइटिंग प्रकटीकरण',
      notFoundTitle: 'बीमा प्लान नहीं मिला',
      notFoundPageTitle: 'प्लान नहीं मिला',
      notFoundDesc: 'अनुरोधित उदाहरणात्मक प्लान आईडी CareNest सूची में मौजूद नहीं है।',
      backToPlans: 'बीमा प्लान पर लौटें',
      requestedIdLabel: 'अनुरोधित planId:',
      compareWithAnother: 'अन्य प्लान से तुलना करें',
      allPlans: 'सभी प्लान',
      overviewTab: 'कवरेज अवलोकन',
      highlightsTab: 'मुख्य विशेषताएँ',
      exclusionsTab: 'अपवाद और प्रतीक्षा अवधि',
      eligibilityLabel: 'सांकेतिक पात्रता',
      roomRentLabel: 'कमरा किराया नियम',
      prePostLabel: 'भर्ती-पूर्व / पश्चात',
      daysLabel: (pre, post) => `${pre} दिन / ${post} दिन`,
      fixedBenefitNa: 'निश्चित-लाभ (लागू नहीं)',
      dayCareLabel: 'डे-केयर प्रक्रियाएँ',
      annualCheckupLabel: 'वार्षिक स्वास्थ्य जांच',
      included: 'शामिल',
      notIncluded: 'शामिल नहीं',
      notApplicable: 'लागू नहीं',
      underwritingNotesHeading: 'अंडरराइटिंग और पॉलिसी जारी करने संबंधी नोट्स',
      feeReminderTitle: 'सत्यापन शुल्क बनाम प्रीमियम अनुस्मारक',
    },
    compare: {
      pageTitle: 'प्लान तुलना करें',
      breadcrumb: 'प्लान तुलना करें',
      eyebrow: 'आमने-सामने तुलना',
      title: 'बीमा प्लान की तुलना करें',
      description:
        'बीमा राशि, सांकेतिक प्रीमियम, प्रतीक्षा अवधि और सह-भुगतान प्रकटीकरण के आधार पर अधिकतम 3 उदाहरणात्मक प्लान की तुलना करें।',
      selectedLabel: (count, max) => `${max} में से ${count} प्लान की तुलना`,
      addPlanLabel: 'तुलना के लिए प्लान जोड़ें',
      addPlanPlaceholder: 'कोई अन्य प्लान चुनें...',
      allPlansAdded: 'अधिकतम 3 प्लान चयनित हैं',
      removePlan: 'हटाएँ',
      attributeHeading: 'प्लान विशेषता',
      viewDetails: 'विवरण देखें',
      rows: {
        category: 'श्रेणी',
        provider: 'उदाहरणात्मक प्रदाता',
        sumInsured: 'बीमा राशि',
        premium: 'सांकेतिक वार्षिक प्रीमियम',
        perYear: '/ वर्ष',
        waitingPeriod: 'प्रतीक्षा अवधि',
        months: 'माह',
        roomRent: 'कमरा किराया नियम',
        prePost: 'भर्ती-पूर्व / पश्चात',
        dayCare: 'डे-केयर प्रक्रियाएँ',
        annualCheckup: 'वार्षिक निवारक जांच',
        copay: 'सह-भुगतान प्रकटीकरण',
        copayZero: '0% (उदाहरणात्मक)',
        eligibility: 'सांकेतिक पात्रता',
        included: 'शामिल',
        notIncluded: 'शामिल नहीं',
        notApplicable: 'लागू नहीं',
        fixedBenefitNa: 'निश्चित-लाभ (लागू नहीं)',
      },
      disclosureTitle: 'उदाहरणात्मक तुलना सूचना',
    },
    schemes: {
      pageTitle: 'स्वास्थ्य योजनाएँ',
      breadcrumb: 'स्वास्थ्य योजनाएँ',
      eyebrow: 'केवल स्वामी-अनुमोदित योजनाएँ',
      title: 'सत्यापित स्वास्थ्य योजनाएँ',
      description:
        'केवल वे उदाहरणात्मक स्वास्थ्य सहायता योजनाएँ देखें जिन्होंने सत्यापन और स्पष्ट स्वामी अनुमोदन पूरा कर लिया है। ड्राफ्ट और लंबित रिकॉर्ड बाहर रखे गए हैं।',
      searchLabel: 'योजनाएँ खोजें',
      searchPlaceholder: 'योजना नाम, कोड या लाभार्थी से खोजें...',
      categoryLabel: 'श्रेणी',
      showingCount: (count) => `${count} स्वामी-अनुमोदित योजना(एँ) दिखाई जा रही हैं`,
      ownerApprovedBadge: 'स्वामी-अनुमोदित (डेमो)',
      emptyTitle: 'कोई मेल खाने वाली स्वामी-अनुमोदित योजना नहीं',
      emptyDesc: 'कोई अन्य शब्द आज़माएँ या श्रेणी फ़िल्टर साफ़ करें।',
      targetBeneficiariesLabel: 'लक्षित लाभार्थी',
      benefitCapLabel: 'सांकेतिक लाभ सीमा',
      viewSchemeDetails: 'योजना विवरण देखें',
      governanceAlertTitle: 'स्वामी-अनुमोदन प्रकाशन नियंत्रण',
      notFoundPageTitle: 'योजना उपलब्ध नहीं',
      notFoundTitle: 'स्वास्थ्य योजना उपलब्ध नहीं है',
      notFoundDesc:
        'अनुरोधित योजना आईडी या तो मौजूद नहीं है या सार्वजनिक प्रकाशन के लिए स्वामी-अनुमोदित नहीं है।',
      backToApprovedSchemes: 'अनुमोदित योजनाओं पर लौटें',
      allApprovedSchemes: 'सभी अनुमोदित योजनाएँ',
      coverageScopeLabel: 'कवरेज दायरा',
      regionScopeLabel: 'क्षेत्रीय दायरा',
      assistanceTypeLabel: 'सहायता प्रकार',
      eligibilityHeading: 'उदाहरणात्मक पात्रता मानदंड',
      requiredDocsHeading: 'आवश्यक सहायक दस्तावेज़',
      disclosuresHeading: 'महत्वपूर्ण प्रकटीकरण',
      prepareTitle: 'अपनी पारिवारिक सत्यापन प्रोफ़ाइल तैयार करें',
      prepareDesc:
        'परिवार के सदस्यों और आवश्यक दस्तावेज़ों को व्यवस्थित करने के लिए नागरिक पोर्टल में पंजीकरण या साइन इन करें।',
      goToCitizenLogin: 'नागरिक पोर्टल खोलें',
    },
    contact: {
      pageTitle: 'संपर्क करें',
      breadcrumb: 'संपर्क करें',
      eyebrow: 'सहायता और पूछताछ',
      title: 'CareNest से संपर्क करें',
      description:
        'प्लेटफ़ॉर्म प्रक्रिया, प्रकटीकरण या सत्यापन नियमों के बारे में क्लाइंट-साइड सत्यापित पूछताछ भेजें।',
      successTitle: 'नकली पूछताछ स्थानीय रूप से दर्ज की गई',
      successDesc: (name, refId) => `धन्यवाद, ${name}। डेमो संदर्भ आईडी: ${refId}।`,
      successNotice:
        'केवल फ्रंटएंड सिमुलेशन मोड: कोई ईमेल, SMS या बैकएंड टिकट भेजा नहीं गया है। दूसरा परीक्षण करने के लिए फ़ॉर्म रीसेट करें।',
      sendAnother: 'एक और नकली पूछताछ भेजें',
      browseFaqs: 'सामान्य प्रश्न पढ़ें',
      formTitle: 'पूछताछ भेजें (क्लाइंट-साइड सिमुलेशन)',
      formNotice: 'कृपया संवेदनशील पहचान संख्या या वास्तविक चिकित्सा/वित्तीय विवरण दर्ज न करें।',
      fullNameLabel: 'पूरा नाम',
      fullNamePlaceholder: 'जैसे अनन्या शर्मा',
      emailLabel: 'ईमेल पता',
      emailPlaceholder: 'जैसे ananya@example.com',
      mobileLabel: 'मोबाइल नंबर',
      optionalText: 'वैकल्पिक',
      mobilePlaceholder: '10-अंकीय भारतीय मोबाइल',
      mobileHint: 'वैकल्पिक — केवल क्लाइंट-साइड सत्यापित; कोई SMS/OTP नहीं भेजा जाता।',
      topicLabel: 'पूछताछ का विषय',
      topics: [
        { value: 'plans', label: 'बीमा प्लान और तुलना' },
        { value: 'schemes', label: 'स्वामी-अनुमोदित स्वास्थ्य योजनाएँ' },
        { value: 'verification', label: '₹50 प्रोफ़ाइल सत्यापन और 30-दिन सीमा' },
        { value: 'security_compliance', label: 'सुरक्षा, गोपनीयता और अनुपालन' },
        { value: 'general', label: 'सामान्य प्लेटफ़ॉर्म प्रश्न' },
      ],
      messageLabel: 'संदेश',
      messagePlaceholder: 'प्लान, स्वामी-अनुमोदित योजनाओं या सत्यापन नियमों के बारे में अपना प्रश्न लिखें...',
      messageHint: 'न्यूनतम 15 अक्षर; Zod द्वारा स्थानीय रूप से सत्यापित।',
      ackLabel: 'मैं समझता/समझती हूँ कि यह फ़ॉर्म केवल फ्रंटएंड सिमुलेशन मोड में चलता है।',
      ackDesc: 'कोई भी वास्तविक संदेश या व्यक्तिगत डेटा किसी बाहरी सर्वर पर नहीं भेजा जाता।',
      submitButton: 'नकली पूछताछ जमा करें',
      clearButton: 'फ़ॉर्म साफ़ करें',
      supportDeskTitle: 'उदाहरणात्मक सहायता डेस्क',
      supportEmailLabel: 'डेमो सहायता ईमेल',
      hoursLabel: 'उदाहरणात्मक समय',
      hoursValue: 'सोमवार–शनिवार, सुबह 9:00 – शाम 6:00 IST',
      selfServiceTitle: 'त्वरित स्व-सहायता',
      readFaqs: 'अक्सर पूछे जाने वाले प्रश्न पढ़ें',
      refundPolicyLink: '₹50 सत्यापन शुल्क और धनवापसी नीति',
      securityLink: 'सुरक्षा और जिम्मेदार रिपोर्टिंग',
      emergencyAlertTitle: 'कोई आपातकालीन चिकित्सा सेवा नहीं',
      emergencyAlertBody:
        'CareNest कोई आपातकालीन चिकित्सा सेवा नहीं है। चिकित्सा आपात स्थिति में तुरंत स्थानीय आपातकालीन सेवाओं से संपर्क करें।',
      errors: {
        fullNameMin: 'अपना पूरा नाम दर्ज करें (कम से कम 2 अक्षर)।',
        emailInvalid: 'एक मान्य ईमेल पता दर्ज करें।',
        mobileInvalid: 'यदि दर्ज किया गया है, तो 10-अंकीय भारतीय मोबाइल नंबर दर्ज करें।',
        topicRequired: 'पूछताछ का विषय चुनें।',
        messageMin: 'कृपया अपने प्रश्न का वर्णन करने के लिए कम से कम 15 अक्षर दर्ज करें।',
        messageMax: 'संदेश 1,000 अक्षरों या उससे कम का होना चाहिए।',
        ackRequired: 'कृपया पुष्टि करें कि आप समझते हैं कि यह केवल फ्रंटएंड सिमुलेशन फ़ॉर्म है।',
      },
    },
    faqs: {
      pageTitle: 'सामान्य प्रश्न',
      breadcrumb: 'सामान्य प्रश्न',
      eyebrow: 'सरल भाषा में उत्तर',
      title: 'अक्सर पूछे जाने वाले प्रश्न',
      description:
        'प्लेटफ़ॉर्म स्वतंत्रता, ₹50 सदस्य प्रोफ़ाइल सत्यापन शुल्क, 30-दिन की समयसीमा, स्वामी-अनुमोदित योजनाओं और शर्तीय बीमा कार्ड पर स्पष्ट उत्तर।',
      searchLabel: 'सामान्य प्रश्न खोजें',
      searchPlaceholder: 'कीवर्ड टाइप करें (जैसे ₹50, 30 दिन, कैशलेस, कार्ड)...',
      topicFilterAria: 'विषय के अनुसार सामान्य प्रश्न फ़िल्टर करें',
      showingPrefix: 'दिखाए जा रहे हैं:',
      showingSuffix: 'प्रश्न',
      expandAll: 'सभी खोलें',
      collapseAll: 'सभी बंद करें',
      emptyTitle: 'कोई मेल खाने वाला प्रश्न नहीं मिला',
      emptyDesc: 'कोई अन्य शब्द आज़माएँ या विषय फ़िल्टर साफ़ करें।',
      stillHaveQuestionTitle: 'क्या अभी भी कोई प्रश्न है?',
      stillHaveQuestionDesc:
        'संपर्क पृष्ठ के माध्यम से नकली पूछताछ भेजें या हमारे कानूनी और अनुपालन पृष्ठ देखें।',
      contactUs: 'संपर्क करें',
      platformDisclaimer: 'प्लेटफ़ॉर्म अस्वीकरण',
    },
  },
};
