import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { AUTH_COOKIE_NAME, verifySessionToken } from "./auth";

export async function requireSession(): Promise<void> {
  const token = (await cookies()).get(AUTH_COOKIE_NAME)?.value;

  if (!verifySessionToken(token)) redirect("/login");
}
