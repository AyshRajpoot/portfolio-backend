import mongoose from "mongoose";
import { env } from "./env";

// ─── MongoDB connection (cached across hot reloads) ───

interface MongoCache {
  conn: mongoose.Connection | null;
  promise: Promise<mongoose.Connection> | null;
}

// global pe cache — dev me hot-reload pe dobara connect nahi hoga
const g = globalThis as unknown as { _mongoCache?: MongoCache };
const cache: MongoCache = g._mongoCache ?? { conn: null, promise: null };
g._mongoCache = cache;

export async function connectDB(): Promise<mongoose.Connection> {
  if (cache.conn && cache.conn.readyState === 1) return cache.conn;

  if (!cache.promise) {
    mongoose.set("strictQuery", true);
    cache.promise = mongoose
      .connect(env.mongoUri, { dbName: "ayesha_portfolio", maxPoolSize: 10 })
      .then((m) => m.connection);
  }

  try {
    cache.conn = await cache.promise;
  } catch (e) {
    cache.promise = null;
    throw e;
  }
  return cache.conn;
}
