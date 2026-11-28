import { validateEnv } from './env.validation';

describe('Environment Validation', () => {
  const validConfig = {
    NODE_ENV: 'development',
    PORT: '4000',
    API_PREFIX: 'api/v1',
    MONGODB_URI: 'mongodb://127.0.0.1:27017/carenest',
    MONGODB_MAX_POOL_SIZE: '10',
    MONGODB_SERVER_SELECTION_TIMEOUT_MS: '5000',
    CORS_ORIGIN: 'http://localhost:5173',
    THROTTLE_TTL: '60',
    THROTTLE_LIMIT: '100',
    JWT_ACCESS_SECRET: 'this_is_a_very_secure_secret_with_at_least_32_characters_1',
    JWT_ACCESS_TTL: '365d',
    JWT_REFRESH_SECRET: 'this_is_a_very_secure_refresh_secret_with_32_characters_2',
    JWT_REFRESH_TTL: '365d',
    STORAGE_PROVIDER: 'local',
  };

  it('should validate a valid environment configuration', () => {
    const parsed = validateEnv(validConfig);
    expect(parsed.PORT).toBe(4000);
    expect(parsed.NODE_ENV).toBe('development');
    expect(parsed.MONGODB_MAX_POOL_SIZE).toBe(10);
  });

  it('should fail fast if MONGODB_URI is missing', () => {
    const invalidConfig = { ...validConfig, MONGODB_URI: '' };
    expect(() => validateEnv(invalidConfig)).toThrow('Invalid environment configuration');
  });

  it('should fail fast if JWT_ACCESS_SECRET is under 32 characters', () => {
    const invalidConfig = { ...validConfig, JWT_ACCESS_SECRET: 'too-short' };
    expect(() => validateEnv(invalidConfig)).toThrow('Invalid environment configuration');
  });
});
