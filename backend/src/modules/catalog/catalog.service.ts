import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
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

@Injectable()
export class CatalogService {
  private static readonly CACHE_TTL_MS = 60_000;
  private plansCache: { data: InsurancePlan[]; expiresAt: number } | null = null;
  private schemesCache: { data: HealthScheme[]; expiresAt: number } | null = null;
  private plansInFlight: Promise<InsurancePlan[]> | null = null;
  private schemesInFlight: Promise<HealthScheme[]> | null = null;

  constructor(
    @InjectModel(InsurancePlan.name)
    private readonly planModel: Model<InsurancePlanDocument>,
    @InjectModel(HealthScheme.name)
    private readonly schemeModel: Model<HealthSchemeDocument>,
    @InjectModel(ContactInquiry.name)
    private readonly contactModel: Model<ContactInquiryDocument>,
  ) {}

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
