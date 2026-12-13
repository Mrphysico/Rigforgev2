import mongoose from 'mongoose';

/**
 * Connects to MongoDB using MONGO_URI.
 * In production, a missing URI or failed connection exits the process.
 * In development, logs a warning and allows the server to continue starting.
 */
export async function connectDB(): Promise<void> {
  const mongoUri = process.env.MONGO_URI?.trim();
  const isProduction = process.env.NODE_ENV === 'production';

  if (!mongoUri) {
    if (isProduction) {
      console.error('[DB] Error: MONGO_URI is required in production. Exiting.');
      process.exit(1);
    }

    console.warn('[DB] Warning: MONGO_URI is not set in server/.env. Continuing without MongoDB.');
    return;
  }

  mongoose.connection.on('error', (err) => {
    console.error(`[DB] MongoDB runtime error: ${err.message}`);
  });

  mongoose.connection.on('disconnected', () => {
    console.warn('[DB] MongoDB disconnected.');
  });

  try {
    await mongoose.connect(mongoUri, { serverSelectionTimeoutMS: 5000 });
    console.log('[DB] Connected to MongoDB.');
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);

    if (isProduction) {
      console.error(`[DB] Error: Failed to connect to MongoDB in production (${message}). Exiting.`);
      process.exit(1);
    }

    console.warn(`[DB] Warning: Failed to connect to MongoDB (${message}). Continuing without MongoDB.`);
  }
}
