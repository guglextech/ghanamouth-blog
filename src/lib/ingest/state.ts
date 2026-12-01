import { promises as fs } from "fs";
import path from "path";

const STATE_PATH = path.join(process.cwd(), "data", "ingest-seen.json");

type IngestState = {
  seen: string[];
  updatedAt: string;
};

async function readState(): Promise<IngestState> {
  try {
    const raw = await fs.readFile(STATE_PATH, "utf8");
    const parsed = JSON.parse(raw) as IngestState;
    return {
      seen: Array.isArray(parsed.seen) ? parsed.seen : [],
      updatedAt: parsed.updatedAt || new Date().toISOString(),
    };
  } catch {
    return { seen: [], updatedAt: new Date().toISOString() };
  }
}

export async function getSeenLinks() {
  const state = await readState();
  return new Set(state.seen);
}

export async function rememberLinks(links: string[]) {
  const state = await readState();
  const merged = Array.from(new Set([...links, ...state.seen])).slice(0, 5000);
  await fs.mkdir(path.dirname(STATE_PATH), { recursive: true });
  await fs.writeFile(
    STATE_PATH,
    JSON.stringify(
      {
        seen: merged,
        updatedAt: new Date().toISOString(),
      },
      null,
      2,
    ),
    "utf8",
  );
}
