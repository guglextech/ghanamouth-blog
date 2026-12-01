import { ingestGhanaNews } from "../src/lib/ingest/publish";

async function main() {
  const dryRun = process.argv.includes("--dry-run");
  const result = await ingestGhanaNews({ dryRun });
  console.log(
    JSON.stringify(
      {
        ok: true,
        dryRun,
        publishedCount: result.published.length,
        removedCount: result.removed.length,
        created: result.published.filter((item) => item.action === "created").length,
        replaced: result.published.filter((item) => item.action === "replaced").length,
        errors: result.errors,
        published: result.published,
        removed: result.removed,
      },
      null,
      2,
    ),
  );
  if (result.errors.length && result.published.length === 0) {
    process.exitCode = 1;
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
