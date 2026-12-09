import mongoose from "mongoose";
import { env } from "./env.js";

// ─── MongoDB connection (cached — dobara connect nahi hoga) ───

const g = globalThis;
g._mongoCache = g._mongoCache || { conn: null, promise: null };
const cache = g._mongoCache;

export async function connectDB() {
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
