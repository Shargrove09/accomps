"use client";

import { useState, FormEvent, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { btnPrimary, fieldInput } from "@/lib/ui";

// Only follow same-origin paths, so ?from= can't send you to another site after login
function safeRedirectPath(from: string | null, origin: string): string {
  if (!from) return "/";
  try {
    const url = new URL(from, origin);
    if (url.origin !== origin) return "/";
    return url.pathname + url.search + url.hash;
  } catch {
    return "/";
  }
}

function LoginForm() {
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();
  const searchParams = useSearchParams();
  const from = searchParams.get("from");

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ password }),
      });

      // The firewall's 429 body isn't our JSON, so handle it before parsing
      if (response.status === 429) {
        setError("Too many attempts. Try again in a few minutes.");
        return;
      }

      const data = await response.json();

      if (response.ok) {
        // Successful login, redirect to the page they came from or home
        router.push(safeRedirectPath(from, window.location.origin));
        router.refresh(); // Refresh to update auth state
      } else {
        setError(data.error || "Invalid password");
      }
    } catch {
      setError("An error occurred. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-steel-gray px-4">
      <div className="max-w-md w-full space-y-8">
        <div>
          <h1 className="text-center text-3xl font-bold tracking-tight text-mischka">
            Sign in to your account
          </h1>
          <p className="mt-2 text-center text-sm text-kimberly">
            Enter your password to access your accomplishments
          </p>
        </div>
        <form
          className="space-y-6 rounded-lg border border-kimberly bg-ebony-clay p-8 shadow-2xl shadow-black/50"
          onSubmit={handleSubmit}
        >
          <div>
            <label htmlFor="password" className="sr-only">
              Password
            </label>
            <input
              id="password"
              name="password"
              type="password"
              autoComplete="current-password"
              required
              className={fieldInput}
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={isLoading}
            />
          </div>

          {error && (
            <div className="rounded-md bg-red-900/20 border border-red-800 p-3">
              <p role="alert" className="text-sm text-red-400">
                {error}
              </p>
            </div>
          )}

          <button
            type="submit"
            disabled={isLoading}
            className={`${btnPrimary} w-full`}
          >
            {isLoading ? "Signing in..." : "Sign in"}
          </button>
        </form>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-steel-gray">
          <div className="text-kimberly">Loading...</div>
        </div>
      }
    >
      <LoginForm />
    </Suspense>
  );
}
