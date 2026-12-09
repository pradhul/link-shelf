/**
 * Browser-side queue for re-scraping card previews whose image never arrived
 * or no longer loads (Instagram CDN links are signed and expire). It posts to
 * the same route as the manual refresh button, so the new thumbnail is
 * persisted and the card loads straight from the database next visit.
 */

const MAX_CONCURRENT = 2;
/** Space out starts so a full grid doesn't stampede the OG scraper. */
const MIN_GAP_MS = 250;
/** One automatic attempt per save per tab — never retry a save in a loop. */
const ATTEMPTS_KEY = "link-shelf:thumb-attempts";
const MAX_TRACKED_ATTEMPTS = 500;

type Job = {
  saveId: string;
  resolve: (thumbnailUrl: string | null) => void;
};

const queue: Job[] = [];
const inFlight = new Map<string, Promise<string | null>>();
const attempted = new Set<string>();
let seeded = false;
let active = 0;
let nextStartAt = 0;

function attempts() {
  if (!seeded) {
    seeded = true;
    try {
      const raw = window.sessionStorage.getItem(ATTEMPTS_KEY);
      const parsed: unknown = raw ? JSON.parse(raw) : null;
      if (Array.isArray(parsed)) {
        for (const id of parsed) {
          if (typeof id === "string") attempted.add(id);
        }
      }
    } catch {
      /* private mode — the in-memory set still guards against loops */
    }
  }
  return attempted;
}

function markAttempted(saveId: string) {
  attempts().add(saveId);
  try {
    window.sessionStorage.setItem(
      ATTEMPTS_KEY,
      JSON.stringify([...attempted].slice(-MAX_TRACKED_ATTEMPTS)),
    );
  } catch {
    /* ignore — dedupe falls back to this tab's in-memory set */
  }
}

async function run(job: Job) {
  markAttempted(job.saveId);
  let thumbnailUrl: string | null = null;
  try {
    const res = await fetch(`/api/saves/${job.saveId}/refresh-preview`, {
      method: "POST",
    });
    if (res.ok) {
      const save = await res.json();
      if (typeof save?.thumbnailUrl === "string") {
        thumbnailUrl = save.thumbnailUrl;
      }
    }
  } catch {
    /* offline or scrape failed — the manual refresh button stays available */
  } finally {
    inFlight.delete(job.saveId);
    active -= 1;
    job.resolve(thumbnailUrl);
    drain();
  }
}

function drain() {
  while (active < MAX_CONCURRENT && queue.length > 0) {
    const job = queue.shift()!;
    active += 1;
    const delay = Math.max(0, nextStartAt - Date.now());
    nextStartAt = Date.now() + delay + MIN_GAP_MS;
    window.setTimeout(() => void run(job), delay);
  }
}

/**
 * Queue a preview re-scrape for a save. Resolves with the fresh thumbnail URL,
 * or `null` when the save was already attempted in this tab or the scrape came
 * back empty.
 */
export function queueThumbnailRefresh(saveId: string): Promise<string | null> {
  const pending = inFlight.get(saveId);
  if (pending) return pending;
  if (attempts().has(saveId)) return Promise.resolve(null);

  const job = new Promise<string | null>((resolve) => {
    queue.push({ saveId, resolve });
  });
  inFlight.set(saveId, job);
  drain();
  return job;
}
