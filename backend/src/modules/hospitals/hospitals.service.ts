import { Injectable, NotFoundException, OnModuleInit } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Hospital, HospitalDocument } from './schemas/hospital.schema';
import { QueryHospitalsDto } from './dto/query-hospitals.dto';
import { escapeRegex } from '@/common/utils/regex.util';
import { buildCursorPage, decodeCursor } from '@/common/dto/cursor-pagination.dto';

@Injectable()
export class HospitalsService implements OnModuleInit {
  constructor(
    @InjectModel(Hospital.name)
    private readonly hospitalModel: Model<HospitalDocument>,
  ) {}

  private static readonly LOCATIONS_CACHE_TTL_MS = 5 * 60 * 1000;
  private static readonly SEARCH_CACHE_TTL_MS = 60 * 1000;
  private static readonly MAX_SEARCH_CACHE_ENTRIES = 100;

  private cachedLocations: {
    data: Array<{ state: string; districts: Array<{ district: string; pinCodes: string[] }> }>;
    expiresAt: number;
  } | null = null;
  private locationsInFlight: Promise<
    Array<{ state: string; districts: Array<{ district: string; pinCodes: string[] }> }>
  > | null = null;
  private readonly searchCache = new Map<
    string,
    {
      data: {
        records: Array<{
          id: string;
          name: string;
          address: string;
          state: string;
          district: string;
          pinCode: string;
          phone?: string;
          latitude?: number;
          longitude?: number;
          coordinates?: { latitude: number; longitude: number };
          verificationStatus: string;
          lastVerifiedAt?: string;
          verifiedDetails: {
            recordKind: string;
            isDemoRecord: boolean;
            verificationEvidenceRef?: string;
            verificationSummary: string;
            verificationSummaryHi: string;
            insurerNetworkClaimed: boolean;
            cashlessClaimed: boolean;
            lastVerifiedAt?: Date | null;
          };
        }>;
        total: number;
        page: number;
        limit: number;
        totalPages: number;
        nextCursor: string | null;
        hasMore: boolean;
      };
      expiresAt: number;
    }
  >();
  private readonly searchInFlight = new Map<
    string,
    Promise<{
      records: Array<{
        id: string;
        name: string;
        address: string;
        state: string;
        district: string;
        pinCode: string;
        phone?: string;
        latitude?: number;
        longitude?: number;
        coordinates?: { latitude: number; longitude: number };
        verificationStatus: string;
        lastVerifiedAt?: string;
        verifiedDetails: {
          recordKind: string;
          isDemoRecord: boolean;
          verificationEvidenceRef?: string;
          verificationSummary: string;
          verificationSummaryHi: string;
          insurerNetworkClaimed: boolean;
          cashlessClaimed: boolean;
          lastVerifiedAt?: Date | null;
        };
      }>;
      total: number;
      page: number;
      limit: number;
      totalPages: number;
      nextCursor: string | null;
      hasMore: boolean;
    }>
  >();

  onModuleInit(): void {
    if (process.env.NODE_ENV !== 'test') {
      void this.getLocations().catch(() => undefined);
    }
  }

  /**
   * Returns geographic location hierarchy (State -> District -> PinCode)
   * derived STRICTLY from verified real hospitals.
   */
  async getLocations() {
    if (this.cachedLocations && Date.now() < this.cachedLocations.expiresAt) {
      return this.cachedLocations.data;
    }

    if (this.locationsInFlight) {
      return this.locationsInFlight;
    }

    const loader =
      typeof this.hospitalModel.aggregate === 'function'
        ? this.hospitalModel
            .aggregate<{
              _id: { state: string; district: string };
              pinCodes: string[];
            }>([
              {
                $match: {
                  verificationStatus: 'verified',
                  recordKind: 'real_verified',
                },
              },
              {
                $group: {
                  _id: { state: '$state', district: '$district' },
                  pinCodes: { $addToSet: '$pinCode' },
                },
              },
            ])
            .exec()
            .then((groups) => {
              const byState: Record<
                string,
                Array<{ district: string; pinCodes: string[] }>
              > = {};
              for (const g of groups) {
                const state = g._id?.state;
                const district = g._id?.district;
                if (!state || !district) continue;
                if (!byState[state]) {
                  byState[state] = [];
                }
                byState[state].push({
                  district,
                  pinCodes: (g.pinCodes || []).filter(Boolean).sort(),
                });
              }
              return Object.entries(byState).map(([state, districts]) => ({
                state,
                districts,
              }));
            })
        : this.hospitalModel
            .find({
              verificationStatus: 'verified',
              recordKind: 'real_verified',
            })
            .select('state district pinCode')
            .lean()
            .exec()
            .then((verifiedHospitals) => {
              const hierarchy: Record<string, Record<string, Set<string>>> = {};
              for (const h of verifiedHospitals) {
                if (!hierarchy[h.state]) {
                  hierarchy[h.state] = {};
                }
                if (!hierarchy[h.state][h.district]) {
                  hierarchy[h.state][h.district] = new Set<string>();
                }
                hierarchy[h.state][h.district].add(h.pinCode);
              }
              return Object.entries(hierarchy).map(([state, districts]) => ({
                state,
                districts: Object.entries(districts).map(([district, pinCodes]) => ({
                  district,
                  pinCodes: Array.from(pinCodes).sort(),
                })),
              }));
            });

    this.locationsInFlight = loader
      .then((result) => {
        this.cachedLocations = {
          data: result,
          expiresAt: Date.now() + HospitalsService.LOCATIONS_CACHE_TTL_MS,
        };
        return result;
      })
      .finally(() => {
        this.locationsInFlight = null;
      });

    return this.locationsInFlight;
  }

  /**
   * Returns verified hospitals matching filters with pagination.
   * STRICT COMPLIANCE: Returns ONLY verified + real_verified records.
   */
  async findPublicHospitals(query: QueryHospitalsDto) {
    const cacheKey = JSON.stringify({
      state: query.state || '',
      district: query.district || '',
      pinCode: query.pinCode || '',
      q: (query.search || query.q || '').trim().toLowerCase(),
      cursor: query.cursor || '',
      page: query.page && query.page > 0 ? query.page : 1,
      limit: query.limit && query.limit > 0 ? query.limit : 10,
    });

    if (process.env.NODE_ENV !== 'test') {
      const cached = this.searchCache.get(cacheKey);
      if (cached && Date.now() < cached.expiresAt) {
        return cached.data;
      }
      const inFlight = this.searchInFlight.get(cacheKey);
      if (inFlight) {
        return inFlight;
      }
    }

    const executeSearch = async () => {
    const filter: Record<string, unknown> = {
      verificationStatus: 'verified',
      recordKind: 'real_verified',
    };

    if (query.state && query.state !== 'all') {
      const cleanState = escapeRegex(query.state.replace(/_/g, ' ').trim());
      filter.state = new RegExp(`^${cleanState}$`, 'i');
    }

    if (query.district && query.district !== 'all') {
      const cleanDistrict = escapeRegex(query.district.replace(/_/g, ' ').trim());
      filter.district = new RegExp(`^${cleanDistrict}$`, 'i');
    }

    if (query.pinCode) {
      filter.pinCode = query.pinCode;
    }

    const searchQuery = (query.search || query.q)?.trim().toLowerCase();
    if (searchQuery) {
      // Safe bounded regex match on normalized nameLower
      filter.nameLower = new RegExp(escapeRegex(searchQuery), 'i');
    }

    const page = query.page && query.page > 0 ? query.page : 1;
    const limit = query.limit && query.limit > 0 ? query.limit : 10;
    const decodedCursor = query.cursor ? decodeCursor(query.cursor) : null;

    if (decodedCursor) {
      filter._id = { $gt: decodedCursor };
    }

    const skip = decodedCursor ? 0 : (page - 1) * limit;
    const sortOrder: Record<string, 1 | -1> = decodedCursor
      ? { _id: 1 }
      : { name: 1, _id: 1 };

    const [total, rawRecords] = await Promise.all([
      this.hospitalModel.countDocuments(filter),
      this.hospitalModel
        .find(filter)
        .select('-__v -nameLower')
        .sort(sortOrder)
        .skip(skip)
        .limit(limit + 1)
        .lean()
        .exec(),
    ]);

    const cursorSlice = buildCursorPage(
      rawRecords,
      limit,
      (h) => (h as { _id?: { toString(): string }; slug?: string })._id?.toString() ?? h.slug,
    );
    const records = cursorSlice.items;

    const formattedRecords = records.map((h) => ({
      id: h.slug,
      name: h.name,
      address: h.address,
      state: h.state,
      district: h.district,
      pinCode: h.pinCode,
      phone: h.phone || undefined,
      latitude: h.latitude ?? undefined,
      longitude: h.longitude ?? undefined,
      coordinates:
        h.latitude && h.longitude
          ? { latitude: h.latitude, longitude: h.longitude }
          : undefined,
      verificationStatus: h.verificationStatus,
      lastVerifiedAt: h.lastVerifiedAt ? h.lastVerifiedAt.toISOString() : undefined,
      verifiedDetails: {
        recordKind: h.recordKind,
        isDemoRecord: false,
        verificationEvidenceRef: h.verificationEvidenceRef,
        verificationSummary: h.verificationSummaryEn,
        verificationSummaryHi: h.verificationSummaryHi,
        insurerNetworkClaimed: false,
        cashlessClaimed: false,
        lastVerifiedAt: h.lastVerifiedAt,
      },
    }));

    const response = {
      records: formattedRecords,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit) || 1,
      nextCursor: cursorSlice.meta.nextCursor,
      hasMore: cursorSlice.meta.hasMore,
    };

    if (process.env.NODE_ENV !== 'test') {
      if (this.searchCache.size >= HospitalsService.MAX_SEARCH_CACHE_ENTRIES) {
        const oldestKey = this.searchCache.keys().next().value;
        if (oldestKey !== undefined) {
          this.searchCache.delete(oldestKey);
        }
      }
      this.searchCache.set(cacheKey, {
        data: response,
        expiresAt: Date.now() + HospitalsService.SEARCH_CACHE_TTL_MS,
      });
    }

    return response;
    };

    if (process.env.NODE_ENV === 'test') {
      return executeSearch();
    }

    const promise = executeSearch().finally(() => {
      this.searchInFlight.delete(cacheKey);
    });
    this.searchInFlight.set(cacheKey, promise);
    return promise;
  }

  /**
   * Returns single verified hospital details.
   * STRICT COMPLIANCE: Rejects demo fixtures or unverified records with 404.
   */
  async findPublicHospitalById(id: string) {
    const hospital = await this.hospitalModel
      .findOne({
        slug: id,
        verificationStatus: 'verified',
        recordKind: 'real_verified',
      })
      .select('-__v -nameLower')
      .lean()
      .exec();

    if (!hospital) {
      throw new NotFoundException(`Hospital '${id}' not found or not verified`);
    }

    return {
      id: hospital.slug,
      name: hospital.name,
      address: hospital.address,
      state: hospital.state,
      district: hospital.district,
      pinCode: hospital.pinCode,
      phone: hospital.phone || undefined,
      latitude: hospital.latitude ?? undefined,
      longitude: hospital.longitude ?? undefined,
      coordinates:
        hospital.latitude && hospital.longitude
          ? { latitude: hospital.latitude, longitude: hospital.longitude }
          : undefined,
      verificationStatus: hospital.verificationStatus,
      lastVerifiedAt: hospital.lastVerifiedAt ? hospital.lastVerifiedAt.toISOString() : undefined,
      verifiedDetails: {
        recordKind: hospital.recordKind,
        isDemoRecord: false,
        verificationEvidenceRef: hospital.verificationEvidenceRef,
        verificationSummary: hospital.verificationSummaryEn,
        verificationSummaryHi: hospital.verificationSummaryHi,
        insurerNetworkClaimed: false,
        cashlessClaimed: false,
        lastVerifiedAt: hospital.lastVerifiedAt,
      },
    };
  }
}
