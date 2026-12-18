import mongoose from "mongoose";
import { ensureIndexes } from "../models/index.js";
import { env } from "./env.js";

export async function connectDB(): Promise<void> {
  if (!env.MONGODB_URI) {
    console.log("[db] MONGODB_URI is not set; skipping MongoDB connection");
    return;
  }

  mongoose.connection.on("error", (error) => {
    console.error("[db] connection error:", error.message);
  });
  mongoose.connection.on("disconnected", () => {
    console.warn("[db] disconnected");
  });

  await mongoose.connect(env.MONGODB_URI, {
    serverSelectionTimeoutMS: 10_000,
    dbName: env.MONGODB_DB_NAME,
  });
  await ensureIndexes();
  console.log(`[db] connected to database "${mongoose.connection.name}"`);
}

export async function disconnectDB(): Promise<void> {
  await mongoose.disconnect();
}

export function isDBConnected(): boolean {
  return mongoose.connection.readyState === 1;
}
