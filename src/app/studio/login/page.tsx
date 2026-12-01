import { Suspense } from "react";
import { redirect } from "next/navigation";
import { isStudioAuthed } from "@/lib/studio/auth";
import { loginAction } from "@/app/studio/actions";

export const metadata = {
  title: "Sign in · Studio",
  robots: { index: false, follow: false },
};

async function LoginForm({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  if (await isStudioAuthed()) redirect("/studio");
  const { error } = await searchParams;

  return (
    <main className="studio-login">
      <form action={loginAction}>
        <p className="studio-kicker">GhanaMouth Studio</p>
        <h1>Write a story</h1>
        <p>Sign in to create, edit, and publish markdown.</p>
        <input
          type="password"
          name="password"
          required
          placeholder="Studio password"
          aria-label="Studio password"
          autoFocus
        />
        {error ? <p className="studio-error">That password didn’t match.</p> : null}
        <button type="submit">Continue</button>
      </form>
    </main>
  );
}

export default function StudioLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  return (
    <Suspense fallback={<main className="studio-login">Loading…</main>}>
      <LoginForm searchParams={searchParams} />
    </Suspense>
  );
}
