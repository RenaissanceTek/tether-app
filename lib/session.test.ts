import {
  evaluateSession,
  plannedMs,
  remainingMs,
  formatRemaining,
  computeStreak,
  bestStreak,
  toSession,
  dayKey,
} from "./session";

describe("evaluateSession", () => {
  test("complete: elapsed fully covers planned duration", () => {
    const start = 1_000_000;
    const end = start + plannedMs(30);
    const r = evaluateSession(start, 30, end);
    expect(r.completed).toBe(true);
    expect(r.elapsedMs).toBe(plannedMs(30));
  });

  test("broken early: ended before planned", () => {
    const start = 1_000_000;
    const end = start + plannedMs(30) - 1;
    const r = evaluateSession(start, 30, end);
    expect(r.completed).toBe(false);
    expect(r.elapsedMs).toBeLessThan(r.plannedMs);
  });

  test("edge at boundary: ended exactly at planned ms is complete", () => {
    const start = 2_000_000;
    const end = start + plannedMs(15);
    const r = evaluateSession(start, 15, end);
    expect(r.completed).toBe(true);
    expect(r.elapsedMs).toBe(r.plannedMs);
  });

  test("overshoot: elapsed > planned stays completed", () => {
    const start = 3_000_000;
    const end = start + plannedMs(60) + 10_000;
    const r = evaluateSession(start, 60, end);
    expect(r.completed).toBe(true);
  });

  test("negative elapsed is clamped to zero", () => {
    const r = evaluateSession(5_000, 15, 4_000);
    expect(r.elapsedMs).toBe(0);
    expect(r.completed).toBe(false);
  });
});

describe("remainingMs", () => {
  test("full remaining at start", () => {
    const start = 10_000;
    expect(remainingMs(start, 15, start)).toBe(plannedMs(15));
  });

  test("zero when past planned", () => {
    const start = 10_000;
    expect(remainingMs(start, 15, start + plannedMs(15) + 5_000)).toBe(0);
  });
});

describe("formatRemaining", () => {
  test("pads seconds and minutes", () => {
    expect(formatRemaining(5_000)).toBe("00:05");
    expect(formatRemaining(65_000)).toBe("01:05");
    expect(formatRemaining(15 * 60 * 1000)).toBe("15:00");
  });
});

describe("streaks", () => {
  const DAY = 86400000;
  const now = new Date(2026, 3, 18, 12).getTime();

  test("computeStreak: today + yesterday completed = 2", () => {
    const full = plannedMs(15);
    const sessions = [
      toSession("a", now - full, 15, now),
      toSession("b", now - DAY - full, 15, now - DAY),
    ];
    expect(computeStreak(sessions, now)).toBe(2);
  });

  test("computeStreak: broken session does not count", () => {
    const broken = {
      id: "x",
      startedAt: now - 100,
      durationMin: 15,
      endedAt: now,
      completed: false,
    };
    expect(computeStreak([broken], now)).toBe(0);
  });

  test("bestStreak: longest consecutive run wins", () => {
    const sessions = [
      toSession("a", now - 6 * DAY, 15, now - 6 * DAY + 100 + plannedMs(15)),
      toSession("b", now - 5 * DAY, 15, now - 5 * DAY + 100 + plannedMs(15)),
      toSession("c", now - 4 * DAY, 15, now - 4 * DAY + 100 + plannedMs(15)),
      toSession("d", now - 2 * DAY, 15, now - 2 * DAY + 100 + plannedMs(15)),
    ];
    expect(bestStreak(sessions)).toBe(3);
  });
});

describe("dayKey", () => {
  test("stable yyyy-mm-dd", () => {
    expect(dayKey(new Date(2026, 0, 5, 14, 30).getTime())).toBe("2026-01-05");
  });
});
