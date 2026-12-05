import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Hospital, HospitalDocument } from './schemas/hospital.schema';
import { QueryHospitalsDto } from './dto/query-hospitals.dto';
import { escapeRegex } from '@/common/utils/regex.util';

@Injectable()
export class HospitalsService {
  constructor(
    @InjectModel(Hospital.name)
    private readonly hospitalModel: Model<HospitalDocument>,
  ) {}

  private static readonly LOCATIONS_CACHE_TTL_MS = 5 * 60 * 1000;
  private cachedLocations: {
    data: Array<{ state: string; districts: Array<{ district: string; pinCodes: string[] }> }>;
    expiresAt: number;
  } | null = null;
  private locationsInFlight: Promise<
    Array<{ state: string; districts: Array<{ district: string; pinCodes: string[] }> }>
  > | null = null;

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

    this.locationsInFlight = this.hospitalModel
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

        const result = Object.entries(hierarchy).map(([state, districts]) => ({
          state,
          districts: Object.entries(districts).map(([district, pinCodes]) => ({
            district,
            pinCodes: Array.from(pinCodes).sort(),
          })),
        }));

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
    const skip = (page - 1) * limit;

    const [total, records] = await Promise.all([
      this.hospitalModel.countDocuments(filter),
      this.hospitalModel
        .find(filter)
        .select('-__v -nameLower')
        .sort({ name: 1 })
        .skip(skip)
        .limit(limit)
        .lean()
        .exec(),
    ]);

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

    return {
      records: formattedRecords,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit) || 1,
    };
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
