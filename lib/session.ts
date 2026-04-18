export type Session = {
  id: string;
  startedAt: number;
  durationMin: number;
  endedAt: number;
  completed: boolean;
};

export type SessionResult = {
  completed: boolean;
  elapsedMs: number;
  plannedMs: number;
};

export function plannedMs(durationMin: number): number {
  return durationMin * 60 * 1000;
}

export function evaluateSession(
  startedAt: number,
  durationMin: number,
  endedAt: number,
): SessionResult {
  const planned = plannedMs(durationMin);
  const elapsed = Math.max(0, endedAt - startedAt);
  return {
    completed: elapsed >= planned,
    elapsedMs: elapsed,
    plannedMs: planned,
  };
}

export function remainingMs(
  startedAt: number,
  durationMin: number,
  now: number,
): number {
  const planned = plannedMs(durationMin);
  const elapsed = Math.max(0, now - startedAt);
  return Math.max(0, planned - elapsed);
}

export function formatRemaining(ms: number): string {
  const total = Math.floor(ms / 1000);
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export function toSession(
  id: string,
  startedAt: number,
  durationMin: number,
  endedAt: number,
): Session {
  const r = evaluateSession(startedAt, durationMin, endedAt);
  return {
    id,
    startedAt,
    durationMin,
    endedAt,
    completed: r.completed,
  };
}

export function computeStreak(
  sessions: Session[],
  now: number = Date.now(),
): number {
  const days = new Set<string>();
  for (const s of sessions) {
    if (!s.completed) continue;
    days.add(dayKey(s.endedAt));
  }
  let streak = 0;
  let cursor = new Date(now);
  while (days.has(dayKey(cursor.getTime()))) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

export function bestStreak(sessions: Session[]): number {
  const days = Array.from(
    new Set(sessions.filter((s) => s.completed).map((s) => dayKey(s.endedAt))),
  ).sort();
  let best = 0;
  let run = 0;
  let prev: string | null = null;
  for (const d of days) {
    if (prev === null) {
      run = 1;
    } else {
      const gap = (dayFromKey(d).getTime() - dayFromKey(prev).getTime()) / 86400000;
      run = gap === 1 ? run + 1 : 1;
    }
    best = Math.max(best, run);
    prev = d;
  }
  return best;
}

export function dayKey(ts: number): string {
  const d = new Date(ts);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function dayFromKey(key: string): Date {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(y, m - 1, d);
}
