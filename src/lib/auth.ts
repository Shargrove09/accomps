/**
 * Authentication utility functions and types
 */

import { createHash, createHmac, timingSafeEqual } from "crypto";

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

const JWT_HEADER = encodePart({ alg: "HS256", typ: "JWT" });

type SessionClaims = { sub: string; iat: number; exp: number };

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

  return safeEqual(password, process.env.AUTH_PASSWORD);
}

// Hashing first makes both buffers 32 bytes, so timingSafeEqual can't throw and length isn't leaked
export function safeEqual(a: string, b: string): boolean {
  const hash = (s: string) => createHash("sha256").update(s).digest();
  return timingSafeEqual(hash(a), hash(b));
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

  if (!secret) throw new Error("AUTH_SESSION_SECRET is not set");
  const iat = Math.floor(Date.now() / 1000); //issued-at
  const claims: SessionClaims = {
    sub: "owner",
    iat,
    exp: iat + AUTH_COOKIE_OPTIONS.maxAge,
  };

  const signingInput = `${JWT_HEADER}.${encodePart(claims)}`;

  return `${signingInput}.${sign(signingInput, secret)}`;
}

export function verifySessionToken(token: string | undefined): boolean {
  if (!token) return false;
  const parts = token.split(".");
  const [header, payload, signature] = parts;

  if (header !== JWT_HEADER) return false;

  if (parts.length !== 3) return false;

  const secret = getSessionSecret();
  if (!secret) return false;
  if (!safeEqual(sign(`${header}.${payload}`, secret), signature)) return false;

  try {
    const res = JSON.parse(Buffer.from(payload, "base64url").toString());
    return typeof res.exp === "number" && Date.now() / 1000 < res.exp;
  } catch {
    return false;
  }
}

function encodePart(obj: object): string {
  return Buffer.from(JSON.stringify(obj)).toString("base64url");
}
