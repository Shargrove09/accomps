/**
 * Authentication utility functions and types
 */

import { createHmac, timingSafeEqual } from "crypto";

export type AuthResponse = {
  success: boolean;
  message?: string;
  error?: string;
};

export type CookieOptions = {
  httpOnly: boolean;
  secure: boolean;
  sameSite: "lax" | "strict" | "none";
  maxAge: number;
  path: string;
};

/**
 * Default cookie options for authentication
 */
export const AUTH_COOKIE_OPTIONS: CookieOptions = {
  httpOnly: true, // Prevents JavaScript access (XSS protection)
  secure: process.env.NODE_ENV === "production", // HTTPS only in production
  sameSite: "lax", // CSRF protection while allowing normal navigation
  maxAge: 60 * 60 * 24 * 7, // 7 days in seconds
  path: "/", // Cookie available across entire site
};

/**
 * Cookie name for authentication session
 */
export const AUTH_COOKIE_NAME = "auth-session";

/**
 * Validates that required environment variables are set
 */
export function validateAuthConfig(): {
  isValid: boolean;
  missingVars: string[];
} {
  const requiredVars = ["AUTH_PASSWORD", "AUTH_SESSION_SECRET"];
  const missingVars = requiredVars.filter((varName) => !process.env[varName]);

  return {
    isValid: missingVars.length === 0,
    missingVars,
  };
}

/**
 * Validates a password against the configured AUTH_PASSWORD
 */
export function validatePassword(password: string): boolean {
  if (!password || !process.env.AUTH_PASSWORD) {
    return false;
  }

  return password === process.env.AUTH_PASSWORD;
}

/**
 * Gets the session secret for cookie signing
 */
export function getSessionSecret(): string | undefined {
  return process.env.AUTH_SESSION_SECRET;
}

function sign(payload: string, secret: string): string {
  return createHmac("sha256", secret).update(payload).digest("base64url");
}

export function createSessionToken(): string {
  const secret = getSessionSecret();
  const issuedAt = Date.now().toString();

  if (secret) {
    const signature = sign(issuedAt, secret);
    return `${issuedAt}.${signature}`;
  }

  throw new Error("AUTH_SESSION_SECRET is not set");
}

export function verifySessionToken(token: string | undefined): boolean {
  if (!token) return false;
  const parts = token.split(".");
  const [issuedAt, signature] = parts;
  if (parts.length !== 2) return false;

  const secret = getSessionSecret();
  if (!secret) throw new Error("AUTH_SESSION_SECRET is not set");
  const expected = sign(issuedAt, secret);
  const expectedBuf = Buffer.from(expected);
  const actualBuf = Buffer.from(signature);
  if (expectedBuf.length !== actualBuf.length) return false;
  if (!timingSafeEqual(expectedBuf, actualBuf)) return false;

  const age = Date.now() - Number(issuedAt);
  return age < AUTH_COOKIE_OPTIONS.maxAge * 1000;
}
