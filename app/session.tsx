import { useEffect, useRef, useState } from "react";
import { View, Text, Pressable, StyleSheet, Platform, Alert } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { theme } from "../lib/theme";
import {
  evaluateSession,
  formatRemaining,
  remainingMs,
  toSession,
} from "../lib/session";
import { appendSession } from "../lib/storage";

export default function SessionScreen() {
  const router = useRouter();
  const { duration } = useLocalSearchParams<{ duration?: string }>();
  const durationMin = Math.max(1, Number(duration) || 30);
  const startedAtRef = useRef<number>(Date.now());
  const [now, setNow] = useState<number>(Date.now());
  const [finished, setFinished] = useState<
    null | { completed: boolean }
  >(null);

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 500);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    if (finished) return;
    const left = remainingMs(startedAtRef.current, durationMin, now);
    if (left === 0) {
      void handleEnd(true);
    }
  }, [now, finished, durationMin]);

  async function handleEnd(auto: boolean) {
    if (finished) return;
    const endedAt = Date.now();
    const r = evaluateSession(startedAtRef.current, durationMin, endedAt);
    const s = toSession(
      String(startedAtRef.current),
      startedAtRef.current,
      durationMin,
      endedAt,
    );
    await appendSession(s);
    setFinished({ completed: r.completed });
    if (!auto && !r.completed) {
      noteBroken();
    }
  }

  function noteBroken() {
    const msg = "Session ended early. Marked as broken. That's fine.";
    if (Platform.OS === "web") {
      (globalThis as any).alert?.(msg);
    } else {
      Alert.alert("Session ended", msg);
    }
  }

  const left = remainingMs(startedAtRef.current, durationMin, now);

  if (finished) {
    return (
      <View style={styles.wrap}>
        <Text style={styles.label}>
          {finished.completed ? "Session complete" : "Session ended"}
        </Text>
        <Text style={styles.detail}>
          {finished.completed
            ? `${durationMin} minutes focused.`
            : "Saved as broken. No judgment — try again when ready."}
        </Text>
        <Pressable
          onPress={() => router.replace("/(tabs)")}
          style={styles.cta}
        >
          <Text style={styles.ctaText}>Back to home</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={styles.wrap}>
      <Text style={styles.label}>Focus session</Text>
      <Text style={styles.timer}>{formatRemaining(left)}</Text>
      <Text style={styles.detail}>{durationMin} minute block</Text>
      <Pressable onPress={() => handleEnd(false)} style={styles.endBtn}>
        <Text style={styles.endText}>End session</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flex: 1,
    backgroundColor: theme.bg,
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
    gap: 16,
  },
  label: { color: theme.muted, fontSize: 14, letterSpacing: 1 },
  timer: {
    color: theme.accent,
    fontSize: 96,
    fontWeight: "700",
    fontVariant: ["tabular-nums"],
  },
  detail: { color: theme.ink, fontSize: 14 },
  endBtn: {
    marginTop: 32,
    borderColor: theme.border,
    borderWidth: 1,
    borderRadius: 8,
    paddingVertical: 14,
    paddingHorizontal: 28,
    backgroundColor: theme.subtle,
  },
  endText: { color: theme.ink, fontSize: 14, fontWeight: "600" },
  cta: {
    marginTop: 24,
    backgroundColor: theme.accent,
    borderRadius: 10,
    paddingVertical: 14,
    paddingHorizontal: 28,
  },
  ctaText: { color: "#022c1b", fontSize: 15, fontWeight: "700" },
});
