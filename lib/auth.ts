import { betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { APIError, createAuthMiddleware } from "better-auth/api";
import { admin, jwt } from "better-auth/plugins";
import { MongoClient } from "mongodb";
import { appRoles } from "@/lib/access-control";

const authUrl = (process.env.BETTER_AUTH_URL ?? "http://localhost:3000").replace(/\/$/, "");
const mongoUri = process.env.MONGODB_URI ?? "mongodb://127.0.0.1:27017";
const dbName = process.env.MONGODB_DB_NAME?.trim() || "waste_management";
const secret =
  process.env.BETTER_AUTH_SECRET ?? "dev-only-insecure-secret-change-me-before-production-32";

const globalForAuth = globalThis as unknown as { wasteMongoClient?: MongoClient };
const mongoClient = globalForAuth.wasteMongoClient ?? new MongoClient(mongoUri);
if (process.env.NODE_ENV !== "production") {
  globalForAuth.wasteMongoClient = mongoClient;
}
const db = mongoClient.db(dbName);

const googleClientId = process.env.GOOGLE_CLIENT_ID?.trim();
const googleClientSecret = process.env.GOOGLE_CLIENT_SECRET?.trim();
const PHONE_REGEX = /^\+?[0-9\s\-()]{7,20}$/;

export const auth = betterAuth({
  baseURL: authUrl,
  secret,
  database: mongodbAdapter(db),
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 8,
    autoSignIn: true,
  },
  socialProviders:
    googleClientId && googleClientSecret
      ? {
          google: {
            clientId: googleClientId,
            clientSecret: googleClientSecret,
          },
        }
      : undefined,
  user: {
    additionalFields: {
      phone: {
        type: "string",
        required: false,
        input: true,
      },
    },
  },
  plugins: [
    admin({
      defaultRole: "customer",
      adminRoles: ["admin"],
      roles: appRoles,
    }),
    jwt({
      jwt: {
        issuer: authUrl,
        audience: authUrl,
        expirationTime: "7d",
        definePayload: ({ user }) => {
          const typedUser = user as typeof user & { role?: string; phone?: string };
          return {
            role: typedUser.role ?? "customer",
            name: user.name,
            email: user.email,
            phone: typedUser.phone ?? undefined,
          };
        },
      },
    }),
  ],
  hooks: {
    before: createAuthMiddleware(async (ctx) => {
      if (ctx.path !== "/sign-up/email") return;

      const body = (ctx.body ?? {}) as Record<string, unknown>;

      if ("role" in body) {
        throw APIError.fromStatus("BAD_REQUEST", {
          message: "You cannot choose a role during registration.",
        });
      }

      const name = typeof body.name === "string" ? body.name.trim() : "";
      if (name.length < 2) {
        throw APIError.fromStatus("BAD_REQUEST", {
          message: "Full name must be at least 2 characters.",
        });
      }

      const phone = typeof body.phone === "string" ? body.phone.trim() : "";
      if (!phone) {
        throw APIError.fromStatus("BAD_REQUEST", { message: "Phone number is required." });
      }
      if (!PHONE_REGEX.test(phone)) {
        throw APIError.fromStatus("BAD_REQUEST", { message: "Enter a valid phone number." });
      }
    }),
  },
  telemetry: { enabled: false },
});
