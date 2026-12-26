import { betterAuth } from "better-auth";
import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { jwt } from "better-auth/plugins";
import { nextCookies } from "better-auth/next-js";
import { MongoClient } from "mongodb";

const globalForMongo = globalThis as unknown as {
  __caterproMongoClient?: MongoClient;
};

const mongoUri = process.env.DB_URI;
if (!mongoUri) {
  throw new Error("DB_URI environment variable is required for BetterAuth");
}

const client = globalForMongo.__caterproMongoClient ?? new MongoClient(mongoUri);
if (process.env.NODE_ENV !== "production") {
  globalForMongo.__caterproMongoClient = client;
}

const db = client.db();

const baseURL = (
  process.env.BETTER_AUTH_URL ??
  process.env.NEXT_PUBLIC_BETTER_AUTH_URL ??
  "http://localhost:3000"
).replace(/\/+$/, "");

export const auth = betterAuth({
  baseURL,
  secret: process.env.BETTER_AUTH_SECRET,
  database: mongodbAdapter(db, {
    client,
  }),
  trustedOrigins: [
    baseURL,
    "http://localhost:3000",
    "http://localhost:3001",
    ...(process.env.NEXT_PUBLIC_API_URL ? [process.env.NEXT_PUBLIC_API_URL] : []),
  ],
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 8,
    maxPasswordLength: 128,
    autoSignIn: false,
  },
  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID ?? "",
      clientSecret: process.env.GOOGLE_CLIENT_SECRET ?? "",
      prompt: "select_account",
    },
  },
  user: {
    additionalFields: {
      role: {
        type: "string",
        required: false,
        defaultValue: "customer",
        input: false, // Prevents users from self-assigning manager/admin
      },
      isActive: {
        type: "boolean",
        required: false,
        defaultValue: true,
        input: false,
      },
      phone: {
        type: "string",
        required: false,
        defaultValue: "",
      },
      address: {
        type: "string",
        required: false,
        defaultValue: "",
      },
      businessName: {
        type: "string",
        required: false,
        defaultValue: "",
      },
      businessDescription: {
        type: "string",
        required: false,
        defaultValue: "",
      },
      businessImage: {
        type: "string",
        required: false,
        defaultValue: "",
      },
      businessAddress: {
        type: "string",
        required: false,
        defaultValue: "",
      },
      businessPhone: {
        type: "string",
        required: false,
        defaultValue: "",
      },
    },
  },
  session: {
    expiresIn: 60 * 60 * 24 * 7, // 7 days
    updateAge: 60 * 60 * 24, // 1 day
    cookieCache: {
      enabled: true,
      maxAge: 60 * 5,
    },
  },
  plugins: [
    jwt({
      jwks: {
        keyPairConfig: {
          alg: "EdDSA",
          crv: "Ed25519",
        },
      },
      jwt: {
        expirationTime: "24h",
        definePayload: ({ user }) => ({
          email: user.email,
          name: user.name,
          role: (user as { role?: string }).role ?? "customer",
          isActive: (user as { isActive?: boolean }).isActive !== false,
        }),
      },
    }),
    nextCookies(),
  ],
});

export type AuthSession = typeof auth.$Infer.Session;
