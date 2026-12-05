import { registerAs } from '@nestjs/config';

export const databaseConfig = registerAs('database', () => ({
  uri: process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/carenest',
  maxPoolSize: parseInt(process.env.MONGODB_MAX_POOL_SIZE || '50', 10),
  minPoolSize: parseInt(process.env.MONGODB_MIN_POOL_SIZE || '5', 10),
  serverSelectionTimeoutMS: parseInt(
    process.env.MONGODB_SERVER_SELECTION_TIMEOUT_MS || '5000',
    10,
  ),
  socketTimeoutMS: parseInt(process.env.MONGODB_SOCKET_TIMEOUT_MS || '20000', 10),
  connectTimeoutMS: 5000,
  maxIdleTimeMS: 60000,
  autoIndex: process.env.NODE_ENV !== 'production',
}));
