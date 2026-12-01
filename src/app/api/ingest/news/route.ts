import { revalidatePath } from "next/cache";
import { connection } from "next/server";
import { NextResponse } from "next/server";
import { ingestGhanaNews } from "@/lib/ingest/publish";

function authorized(request: Request) {
  const secret = process.env.INGEST_SECRET || process.env.CRON_SECRET;
  if (!secret) return process.env.NODE_ENV !== "production";
  const header = request.headers.get("authorization");
  const bearer = header?.startsWith("Bearer ") ? header.slice(7) : "";
  const query = new URL(request.url).searchParams.get("secret");
  return bearer === secret || query === secret;
}

async function run(request: Request) {
  await connection();
  if (!authorized(request)) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }

  const dryRun = new URL(request.url).searchParams.get("dryRun") === "1";
  const result = await ingestGhanaNews({ dryRun });

  if (!dryRun && (result.published.length > 0 || result.removed.length > 0)) {
    revalidatePath("/");
    for (const item of result.published) {
      revalidatePath(`/post/${item.slug}`);
    }
    for (const item of result.removed) {
      revalidatePath(`/post/${item.slug}`);
    }
    revalidatePath("/sitemap.xml");
  }

  return NextResponse.json({
    ok: true,
    dryRun,
    publishedCount: result.published.length,
    removedCount: result.removed.length,
    created: result.published.filter((item) => item.action === "created").length,
    replaced: result.published.filter((item) => item.action === "replaced").length,
    errors: result.errors,
    published: result.published,
    removed: result.removed,
  });
}

export async function GET(request: Request) {
  return run(request);
}

export async function POST(request: Request) {
  return run(request);
}
