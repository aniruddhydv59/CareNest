export type RateLimitCategory = 'auth' | 'expensive' | 'general_api' | 'public';

export type RateLimitPlan =
  | 'citizen'
  | 'verified_member'
  | 'admin'
  | 'super_admin'
  | 'enterprise';

export interface CategoryWindowLimit {
  readonly limit: number;
  readonly windowMs: number;
}

export type PlanRateLimitTable = Record<RateLimitPlan, Record<RateLimitCategory, CategoryWindowLimit>>;

const FIFTEEN_MINUTES_MS = 15 * 60 * 1000;
const ONE_MINUTE_MS = 60 * 1000;

export const DEFAULT_PLAN_RATE_LIMITS: PlanRateLimitTable = {
  citizen: {
    auth: { limit: 5, windowMs: FIFTEEN_MINUTES_MS },
    expensive: { limit: 10, windowMs: ONE_MINUTE_MS },
    general_api: { limit: 60, windowMs: ONE_MINUTE_MS },
    public: { limit: 100, windowMs: ONE_MINUTE_MS },
  },
  verified_member: {
    auth: { limit: 5, windowMs: FIFTEEN_MINUTES_MS },
    expensive: { limit: 20, windowMs: ONE_MINUTE_MS },
    general_api: { limit: 120, windowMs: ONE_MINUTE_MS },
    public: { limit: 100, windowMs: ONE_MINUTE_MS },
  },
  admin: {
    auth: { limit: 5, windowMs: FIFTEEN_MINUTES_MS },
    expensive: { limit: 40, windowMs: ONE_MINUTE_MS },
    general_api: { limit: 180, windowMs: ONE_MINUTE_MS },
    public: { limit: 150, windowMs: ONE_MINUTE_MS },
  },
  super_admin: {
    auth: { limit: 5, windowMs: FIFTEEN_MINUTES_MS },
    expensive: { limit: 60, windowMs: ONE_MINUTE_MS },
    general_api: { limit: 300, windowMs: ONE_MINUTE_MS },
    public: { limit: 200, windowMs: ONE_MINUTE_MS },
  },
  enterprise: {
    auth: { limit: 5, windowMs: FIFTEEN_MINUTES_MS },
    expensive: { limit: 100, windowMs: ONE_MINUTE_MS },
    general_api: { limit: 600, windowMs: ONE_MINUTE_MS },
    public: { limit: 300, windowMs: ONE_MINUTE_MS },
  },
};

export function resolvePlanLimits(
  plan: RateLimitPlan,
  category: RateLimitCategory,
  overrides?: Partial<Record<RateLimitPlan, Partial<Record<RateLimitCategory, CategoryWindowLimit>>>>,
): CategoryWindowLimit {
  const custom = overrides?.[plan]?.[category];
  if (custom && custom.limit > 0 && custom.windowMs > 0) {
    return custom;
  }
  return DEFAULT_PLAN_RATE_LIMITS[plan][category];
}

export function parsePlanOverridesFromEnv(
  rawJson?: string,
): Partial<Record<RateLimitPlan, Partial<Record<RateLimitCategory, CategoryWindowLimit>>>> | undefined {
  if (!rawJson || !rawJson.trim()) {
    return undefined;
  }
  try {
    return JSON.parse(rawJson) as Partial<
      Record<RateLimitPlan, Partial<Record<RateLimitCategory, CategoryWindowLimit>>>
    >;
  } catch {
    return undefined;
  }
}
