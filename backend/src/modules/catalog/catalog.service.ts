import { Injectable, NotFoundException, OnModuleInit, Optional } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import {
  PublicFragmentCacheService,
  normalizeFragmentLocale,
  type SupportedLocale,
} from '@/infrastructure/cache/public-fragment-cache.service';
import {
  InsurancePlan,
  InsurancePlanDocument,
} from './schemas/insurance-plan.schema';
import {
  HealthScheme,
  HealthSchemeDocument,
} from './schemas/health-scheme.schema';
import {
  ContactInquiry,
  ContactInquiryDocument,
} from './schemas/contact-inquiry.schema';
import { QueryPlansDto } from './dto/query-plans.dto';
import { QuerySchemesDto } from './dto/query-schemes.dto';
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
  private schemesCache: { data: HealthScheme[]; expiresAt: number } | null = null;
  private plansInFlight: Promise<InsurancePlan[]> | null = null;
  private schemesInFlight: Promise<HealthScheme[]> | null = null;
  private readonly cache: PublicFragmentCacheService;

  constructor(
    @InjectModel(InsurancePlan.name)
    private readonly planModel: Model<InsurancePlanDocument>,
    @InjectModel(HealthScheme.name)
    private readonly schemeModel: Model<HealthSchemeDocument>,
    @InjectModel(ContactInquiry.name)
    private readonly contactModel: Model<ContactInquiryDocument>,
    @Optional() fragmentCache?: PublicFragmentCacheService,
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
   * Returns list of health schemes.
   * STRICT COMPLIANCE RULE: Public API returns ONLY owner_approved schemes.
   */
  async findSchemes(query: QuerySchemesDto) {
    const isUnfiltered =
      (!query.category || query.category === 'all') &&
      (!query.region || query.region === 'all') &&
      !query.search;

    if (isUnfiltered && process.env.NODE_ENV !== 'test') {
      if (this.schemesCache && Date.now() < this.schemesCache.expiresAt) {
        return this.schemesCache.data;
      }
      if (this.schemesInFlight) {
        return this.schemesInFlight;
      }
      this.schemesInFlight = this.schemeModel
        .find({ approvalStatus: 'owner_approved' })
        .select('-__v')
        .sort({ name: 1 })
        .lean()
        .exec()
        .then((schemes) => {
          this.schemesCache = {
            data: schemes,
            expiresAt: Date.now() + CatalogService.CACHE_TTL_MS,
          };
          return schemes;
        })
        .finally(() => {
          this.schemesInFlight = null;
        });
      return this.schemesInFlight;
    }

    const filter: Record<string, unknown> = {
      approvalStatus: 'owner_approved',
    };

    if (query.category && query.category !== 'all') {
      filter.category = query.category;
    }

    if (query.region && query.region !== 'all') {
      filter.regionScope = new RegExp(escapeRegex(query.region.trim()), 'i');
    }

    if (query.search) {
      const regex = new RegExp(escapeRegex(query.search.trim()), 'i');
      filter.$or = [{ name: regex }, { summary: regex }, { code: regex }];
    }

    const schemes = await this.schemeModel
      .find(filter)
      .select('-__v')
      .sort({ name: 1 })
      .lean()
      .exec();

    return schemes;
  }

  /**
   * Returns single scheme by slug or code.
   * STRICT COMPLIANCE RULE: Returns ONLY owner_approved schemes; rejects unapproved schemes with 404.
   */
  async findSchemeById(id: string) {
    const scheme = await this.schemeModel
      .findOne({
        $or: [{ slug: id }, { code: id }],
        approvalStatus: 'owner_approved',
      })
      .select('-__v')
      .lean()
      .exec();

    if (!scheme) {
      throw new NotFoundException(`Health scheme '${id}' not found or not owner-approved`);
    }

    return scheme;
  }

  /**
   * Invalidates cached catalog lists and pre-rendered locale fragments when content changes.
   */
  invalidateCatalogCache(): number {
    this.plansCache = null;
    this.schemesCache = null;
    return this.cache.invalidate('catalog:public-fragment');
  }

  /**
   * Renders and caches a locale-specific public HTML fragment of active plans and
   * owner-approved health schemes, leaving a dynamic client-side hydration hole
   * for personalized citizen session status.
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
        const [plans, schemes] = await Promise.all([
          this.findPlans({}),
          this.findSchemes({}),
        ]);

        const heading =
          locale === 'hi'
            ? 'केयरनेस्ट स्वास्थ्य योजनाएँ एवं बीमा सुरक्षा निर्देशिका'
            : 'Swasth Bharat Yojna Health Schemes & Insurance Directory';
        const subheading =
          locale === 'hi'
            ? `${schemes.length} सत्यापित योजनाएँ · ${plans.length} सूचनात्मक बीमा प्लान`
            : `${schemes.length} verified schemes · ${plans.length} informational plans`;

        const schemeItemsHtml = schemes
          .map(
            (s) =>
              `<li data-scheme-slug="${escapeHtml(s.slug)}"><strong>${escapeHtml(s.name)}</strong></li>`,
          )
          .join('');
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
          `  <div class="carenest-schemes"><ul>${schemeItemsHtml}</ul></div>`,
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

    return {
      inquiryId: created._id.toString(),
      fullName: created.fullName,
      email: created.email,
      topic: created.topic,
      createdAt: created.createdAt,
      status: created.status,
    };
  }
}
