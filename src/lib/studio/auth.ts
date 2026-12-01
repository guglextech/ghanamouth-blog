import { createHash } from "crypto";
import { cookies } from "next/headers";

const COOKIE = "power_studio";

function expectedToken(): string | null {
  const password =
    process.env.STUDIO_PASSWORD ||
    (process.env.NODE_ENV === "development" ? "power-studio" : "");
  if (!password) return null;
  return createHash("sha256").update(`power-studio:${password}`).digest("hex");
}

export async function isStudioAuthed(): Promise<boolean> {
  const token = expectedToken();
  if (!token) return false;
  const jar = await cookies();
  return jar.get(COOKIE)?.value === token;
}

export async function setStudioSession(): Promise<void> {
  const token = expectedToken();
  if (!token) return;
  const jar = await cookies();
  jar.set(COOKIE, token, {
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
  const expected =
    process.env.STUDIO_PASSWORD ||
    (process.env.NODE_ENV === "development" ? "power-studio" : "");
  return Boolean(expected) && password === expected;
}
