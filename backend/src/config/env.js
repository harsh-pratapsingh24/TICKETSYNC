// Loads and validates environment variables once, at startup.
require("dotenv").config();

function required(name, fallback) {
  const value = process.env[name] ?? fallback;
  if (value === undefined) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
} 

const env = {
  NODE_ENV: process.env.NODE_ENV || "development",
  PORT: Number(process.env.PORT || 4000),

  DB_HOST: required("DB_HOST", "127.0.0.1"),
  DB_PORT: Number(process.env.DB_PORT || 3306),
  DB_USER: required("DB_USER", "root"),
  DB_PASSWORD: process.env.DB_PASSWORD || "",
  DB_NAME: required("DB_NAME", "ticketsync"),
  DB_CONNECTION_LIMIT: Number(process.env.DB_CONNECTION_LIMIT || 10),

  JWT_SECRET: required("JWT_SECRET", "dev-only-change-me"),
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || "7d",

  DEFAULT_TENANT_ID: process.env.DEFAULT_TENANT_ID || "tenant-demo",

  CORS_ORIGINS: (process.env.CORS_ORIGINS || "http://localhost:5173,http://localhost:8888,http://localhost:3000")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean),

  // Firebase Admin is optional: only needed to accept ID tokens from the React app.
  FIREBASE_PROJECT_ID: process.env.FIREBASE_PROJECT_ID || null,
  FIREBASE_CLIENT_EMAIL: process.env.FIREBASE_CLIENT_EMAIL || null,
  FIREBASE_PRIVATE_KEY: process.env.FIREBASE_PRIVATE_KEY
    ? process.env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, "\n")
    : null,

  UPLOAD_DIR: process.env.UPLOAD_DIR || "uploads",
  MAX_UPLOAD_MB: Number(process.env.MAX_UPLOAD_MB || 10),
};

module.exports = env;
