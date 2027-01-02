import mongoose from 'mongoose';
import { env } from './env.js';
import { configureTransactionSupport } from './transactionSupport.js';

export const connectDatabase = async () => {
  mongoose.set('strictQuery', true);

  const connection = await mongoose.connect(env.mongoUri, {
    autoIndex: env.nodeEnv !== 'production',
    dbName: env.mongoDbName,
    // Explicit pool/timeouts: the API runs as 4 fork instances, so the default
    // pool of 100 each could open ~400 sockets to a standalone mongod. Cap it
    // and fail fast on a server-selection/socket stall instead of hanging.
    maxPoolSize: 25,
    minPoolSize: 2,
    serverSelectionTimeoutMS: 10000,
    socketTimeoutMS: 45000,
  });

  const { host, name } = connection.connection;
  console.log(`MongoDB connected to ${host}/${name}`);

  await configureTransactionSupport(connection.connection);
};
