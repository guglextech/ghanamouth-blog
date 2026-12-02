import { createHash } from "crypto";
import { cookies } from "next/headers";

const COOKIE = "power_studio";
const DEFAULT_STUDIO_PASSWORD = "Test@1234567";

function studioPassword(): string {
  return process.env.STUDIO_PASSWORD?.trim() || DEFAULT_STUDIO_PASSWORD;
}

function expectedToken(): string {
  return createHash("sha256")
    .update(`1234567890:${studioPassword()}`)
    .digest("hex");
}

export async function isStudioAuthed(): Promise<boolean> {
  const jar = await cookies();
  return jar.get(COOKIE)?.value === expectedToken();
}

export async function setStudioSession(): Promise<void> {
  const jar = await cookies();
  jar.set(COOKIE, expectedToken(), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 14,
  });
}

export async function clearStudioSession(): Promise<void> {
  const jar = await cookies();
  jar.delete(COOKIE);
}

export function checkStudioPassword(password: string): boolean {
  return password === studioPassword();
}
