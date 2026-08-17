import mongoose from "mongoose";

const MONGODB_URI = process.env.MONGODB_URI as string | undefined;

export function isDbConfigured(): boolean {
  return Boolean(MONGODB_URI);
}

interface MongooseCache {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose | null> | null;
}

declare global {
  // eslint-disable-next-line no-var
  var mongooseCache: MongooseCache | undefined;
}

const cached: MongooseCache = globalThis.mongooseCache ?? {
  conn: null,
  promise: null,
};

globalThis.mongooseCache = cached;

/**
 * Connects to MongoDB when `MONGODB_URI` is configured.
 * Returns the mongoose instance, or `null` when no URI is set / connection
 * fails. The app falls back to an in-memory store in that case so the whole
 * flow keeps working locally without a database server.
 */
export async function dbConnect(): Promise<typeof mongoose | null> {
  if (!MONGODB_URI) return null;
  if (cached.conn) return cached.conn;
  if (!cached.promise) {
    const opts = {
      bufferCommands: false,
      serverSelectionTimeoutMS: 8000,
    };
    cached.promise = mongoose
      .connect(MONGODB_URI, opts)
      .then((m) => {
        cached.conn = m;
        return m;
      })
      .catch((err) => {
        console.warn("[db] MongoDB connection failed, using in-memory store.", err.message);
        cached.promise = null;
        cached.conn = null;
        return null;
      });
  }
  return cached.promise;
}

export default dbConnect;