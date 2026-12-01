import { promises as fs } from "fs";
import path from "path";

const STATE_PATH = path.join(process.cwd(), "data", "ingest-seen.json");

type IngestState = {
  seen: string[];
  updatedAt: string;
};

export async function writeSeenLinks(links: string[]) {
  await fs.mkdir(path.dirname(STATE_PATH), { recursive: true });
  await fs.writeFile(
    STATE_PATH,
    JSON.stringify(
      {
        seen: Array.from(new Set(links)),
        updatedAt: new Date().toISOString(),
      } satisfies IngestState,
      null,
      2,
    ),
    "utf8",
  );
}
