import { Injectable, NotFoundException, OnModuleInit, Optional } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import {
  PublicFragmentCacheService,
  normalizeFragmentLocale,
  type SupportedLocale,
} from '@/infrastructure/cache/public-fragment-cache.service';
import { ContactMailService } from '@/infrastructure/mail/contact-mail.service';
import {
  InsurancePlan,
  InsurancePlanDocument,
} from './schemas/insurance-plan.schema';
import {
  ContactInquiry,
  ContactInquiryDocument,
} from './schemas/contact-inquiry.schema';
import {
  HealthScheme,
  HealthSchemeDocument,
} from './schemas/health-scheme.schema';
import {
  MemberVerification,
  MemberVerificationDocument,
} from '@/modules/verification/schemas/member-verification.schema';
import {
  Application,
  ApplicationDocument,
} from '@/modules/applications/schemas/application.schema';
import { User, UserDocument } from '@/modules/auth/schemas/user.schema';
import { QueryPlansDto } from './dto/query-plans.dto';
import { CreateContactInquiryDto } from './dto/create-contact-inquiry.dto';
import { escapeRegex } from '@/common/utils/regex.util';

function escapeHtml(raw: unknown): string {
  return String(raw ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

@Injectable()
export class CatalogService implements OnModuleInit {
  private static readonly CACHE_TTL_MS = 60_000;
  private static readonly FRAGMENT_TTL_MS = 5 * 60_000;
  private plansCache: { data: InsurancePlan[]; expiresAt: number } | null = null;
  private plansInFlight: Promise<InsurancePlan[]> | null = null;
  private readonly cache: PublicFragmentCacheService;

  constructor(
    @InjectModel(InsurancePlan.name)
    private readonly planModel: Model<InsurancePlanDocument>,
    @InjectModel(ContactInquiry.name)
    private readonly contactModel: Model<ContactInquiryDocument>,
    @Optional() fragmentCache?: PublicFragmentCacheService,
    @Optional() private readonly contactMailService?: ContactMailService,
    @Optional()
    @InjectModel(HealthScheme.name)
    private readonly schemeModel?: Model<HealthSchemeDocument>,
    @Optional()
    @InjectModel(MemberVerification.name)
    private readonly verificationModel?: Model<MemberVerificationDocument>,
    @Optional()
    @InjectModel(Application.name)
    private readonly applicationModel?: Model<ApplicationDocument>,
    @Optional()
    @InjectModel(User.name)
    private readonly userModel?: Model<UserDocument>,
  ) {
    this.cache = fragmentCache ?? new PublicFragmentCacheService();
  }

  onModuleInit(): void {
    if (process.env.NODE_ENV !== 'test') {
      this.cache.startScheduledRegeneration(60_000);
    }
  }

  /**
   * Returns list of insurance plans matching query filters.
   */
  async findPlans(query: QueryPlansDto) {
    const isUnfiltered =
      (!query.category || query.category === 'all') &&
      query.minSumInsured === undefined &&
      query.maxSumInsured === undefined &&
      !query.search;

    if (isUnfiltered && process.env.NODE_ENV !== 'test') {
      if (this.plansCache && Date.now() < this.plansCache.expiresAt) {
        return this.plansCache.data;
      }
      if (this.plansInFlight) {
        return this.plansInFlight;
      }
      this.plansInFlight = this.planModel
        .find({ isActive: true })
        .select('-__v')
        .sort({ sumInsuredInr: 1 })
        .lean()
        .exec()
        .then((plans) => {
          this.plansCache = { data: plans, expiresAt: Date.now() + CatalogService.CACHE_TTL_MS };
          return plans;
        })
        .finally(() => {
          this.plansInFlight = null;
        });
      return this.plansInFlight;
    }

    const filter: Record<string, unknown> = { isActive: true };

    if (query.category && query.category !== 'all') {
      filter.category = query.category;
    }

    if (query.minSumInsured !== undefined || query.maxSumInsured !== undefined) {
      filter.sumInsuredInr = {};
      if (query.minSumInsured !== undefined) {
        (filter.sumInsuredInr as Record<string, number>).$gte = query.minSumInsured;
      }
      if (query.maxSumInsured !== undefined) {
        (filter.sumInsuredInr as Record<string, number>).$lte = query.maxSumInsured;
      }
    }

    if (query.search) {
      const regex = new RegExp(escapeRegex(query.search.trim()), 'i');
      filter.$or = [{ name: regex }, { summary: regex }, { code: regex }];
    }

    const plans = await this.planModel
      .find(filter)
      .select('-__v')
      .sort({ sumInsuredInr: 1 })
      .lean()
      .exec();

    return plans;
  }

  /**
   * Returns single plan by slug or code.
   */
  async findPlanById(id: string) {
    const plan = await this.planModel
      .findOne({
        $or: [{ slug: id }, { code: id }],
        isActive: true,
      })
      .select('-__v')
      .lean()
      .exec();

    if (!plan) {
      throw new NotFoundException(`Insurance plan '${id}' not found`);
    }

    return plan;
  }

  /**
   * Invalidates cached catalog lists and pre-rendered locale fragments when content changes.
   */
  invalidateCatalogCache(): number {
    this.plansCache = null;
    return this.cache.invalidate('catalog:public-fragment');
  }

  /**
   * Renders and caches a locale-specific public HTML fragment of active plans,
   * leaving a dynamic client-side hydration hole for personalized citizen session status.
   */
  async getPublicCatalogFragment(rawLocale?: string) {
    const locale: SupportedLocale = normalizeFragmentLocale(rawLocale);
    const cacheKey = this.cache.buildKey({
      resource: 'catalog:public-fragment',
      locale,
      variant: 'html',
    });

    return this.cache.getOrRender(
      cacheKey,
      async () => {
        const plans = await this.findPlans({});

        const heading =
          locale === 'hi'
            ? 'स्वास्थ्य भारत योजना — बीमा सुरक्षा निर्देशिका'
            : 'Swasth Bharat Yojna Insurance Directory';
        const subheading =
          locale === 'hi'
            ? `${plans.length} सूचनात्मक बीमा प्लान`
            : `${plans.length} informational plans`;

        const planItemsHtml = plans
          .map(
            (p) =>
              `<li data-plan-slug="${escapeHtml(p.slug)}"><strong>${escapeHtml(p.name)}</strong></li>`,
          )
          .join('');

        return [
          `<section class="carenest-public-catalog" lang="${locale}" data-locale="${locale}">`,
          `  <header><h1>${heading}</h1><p>${subheading}</p></header>`,
          `  <div id="carenest-session-hole" data-carenest-hole="citizen-session" data-hydrate="true" data-locale="${locale}"></div>`,
          `  <div class="carenest-plans"><ul>${planItemsHtml}</ul></div>`,
          `</section>`,
        ].join('\n');
      },
      { ttlMs: CatalogService.FRAGMENT_TTL_MS },
    );
  }

  /**
   * Submits a contact inquiry.
   */
  async createContactInquiry(
    dto: CreateContactInquiryDto,
    meta?: { ipAddress?: string; userAgent?: string },
  ) {
    const created = await this.contactModel.create({
      ...dto,
      ipAddress: meta?.ipAddress,
      userAgent: meta?.userAgent,
    });

    const mailResult = this.contactMailService
      ? await this.contactMailService.sendInquiryNotification({
          inquiryId: created._id.toString(),
          fullName: created.fullName,
          email: created.email,
          mobileNumber: created.mobileNumber,
          topic: created.topic,
          message: created.message,
          createdAt: created.createdAt,
        })
      : { sent: false, reason: 'mail_service_unavailable' };

    return {
      inquiryId: created._id.toString(),
      fullName: created.fullName,
      email: created.email,
      topic: created.topic,
      createdAt: created.createdAt,
      status: created.status,
      emailNotificationSent: mailResult.sent,
      userConfirmationSent: mailResult.userConfirmationSent ?? false,
    };
  }

  /**
   * Lists owner-approved schemes/plans dynamically for citizens and public catalog.
   */
  async findSchemes() {
    if (!this.schemeModel) {
      return [];
    }

    const items = await this.schemeModel
      .find({ approvalStatus: 'owner_approved' })
      .sort({ createdAt: -1 })
      .select('slug code name category categoryLabel indicativeBenefitCapInr summary')
      .lean()
      .exec();

    return items.map((item) => ({
      schemeId: item.code,
      slug: item.slug,
      name: item.name,
      category: item.category,
      categoryLabel: item.categoryLabel,
      indicativeBenefitCapInr: item.indicativeBenefitCapInr,
      summary: item.summary,
    }));
  }

  private maskHolderName(rawName: string | undefined | null): string {
    const clean = (rawName || '').trim();
    if (!clean) return 'Verified Citizen';
    return clean
      .split(/\s+/)
      .map((part) => (part.length <= 1 ? `${part}*` : `${part[0]}${'*'.repeat(Math.min(3, part.length - 1))}`))
      .join(' ');
  }

  /**
   * Public non-PII verification of an Insurance Card ID (SBY-5L-...) or Scheme Receipt ID (REC-CN-APP-... / CN-APP-...).
   */
  async verifyPublicId(rawId: string) {
    const normalized = (rawId || '').trim().toUpperCase();
    if (!normalized) {
      return { valid: false, id: '' };
    }

    if (normalized.startsWith('SBY-5L-') && this.verificationModel) {
      const verif = await this.verificationModel
        .findOne({ insuranceCardId: normalized })
        .select('citizenUserId insuranceCardId insuranceIssuedAt insuranceValidUntil paymentStatus status')
        .lean()
        .exec();

      if (!verif || verif.paymentStatus !== 'payment_successful') {
        return { valid: false, id: normalized };
      }

      const user = this.userModel
        ? await this.userModel
            .findById(verif.citizenUserId)
            .select('displayName')
            .lean()
            .exec()
        : null;

      return {
        valid: true,
        type: 'insurance_card' as const,
        id: verif.insuranceCardId,
        maskedHolderName: this.maskHolderName(user?.displayName),
        schemeName: '5 Lakh Free Insurance Plan (2 Years)',
        coverageAmountInr: 500000,
        status: 'active',
        issuedAt: verif.insuranceIssuedAt || null,
        validUntil: verif.insuranceValidUntil || null,
      };
    }

    const appRef = normalized.startsWith('REC-') ? normalized.slice(4) : normalized;
    if (appRef.startsWith('CN-APP-') && this.applicationModel) {
      const app = await this.applicationModel
        .findOne({ referenceId: appRef })
        .select('referenceId schemeId schemeName citizenName status submittedAt updatedAt')
        .lean()
        .exec();

      if (!app || app.status !== 'approved') {
        return { valid: false, id: normalized };
      }

      return {
        valid: true,
        type: 'scheme_receipt' as const,
        id: `REC-${app.referenceId}`,
        referenceId: app.referenceId,
        maskedHolderName: this.maskHolderName(app.citizenName),
        schemeName: app.schemeName,
        schemeId: app.schemeId,
        status: app.status,
        issuedAt: app.updatedAt || app.submittedAt || null,
      };
    }

    return { valid: false, id: normalized };
  }
}
