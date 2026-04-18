import { useCallback, useState } from "react";
import {
  View,
  Text,
  Pressable,
  StyleSheet,
  ScrollView,
} from "react-native";
import { useFocusEffect, useRouter } from "expo-router";
import { theme } from "../../lib/theme";
import { getPartners, getSessions } from "../../lib/storage";
import { computeStreak } from "../../lib/session";
import type { Partner } from "../../content/seed-partners";

const DURATIONS = [15, 30, 60, 90];

export default function Home() {
  const router = useRouter();
  const [duration, setDuration] = useState<number>(30);
  const [streak, setStreak] = useState<number>(0);
  const [partners, setPartners] = useState<Partner[]>([]);

  useFocusEffect(
    useCallback(() => {
      (async () => {
        const [ps, sessions] = await Promise.all([
          getPartners(),
          getSessions(),
        ]);
        setPartners(ps);
        setStreak(computeStreak(sessions));
      })();
    }, []),
  );

  const start = () => {
    router.push({ pathname: "/session", params: { duration: String(duration) } });
  };

  return (
    <ScrollView style={styles.wrap} contentContainerStyle={styles.content}>
      <View style={styles.streakCard}>
        <Text style={styles.streakLabel}>Current streak</Text>
        <Text style={styles.streakValue}>
          {streak} <Text style={styles.streakUnit}>day{streak === 1 ? "" : "s"}</Text>
        </Text>
      </View>

      <Text style={styles.sectionLabel}>Duration</Text>
      <View style={styles.row}>
        {DURATIONS.map((d) => {
          const on = d === duration;
          return (
            <Pressable
              key={d}
              onPress={() => setDuration(d)}
              style={[styles.chip, on && styles.chipOn]}
            >
              <Text style={[styles.chipText, on && styles.chipTextOn]}>
                {d} min
              </Text>
            </Pressable>
          );
        })}
      </View>

      <Pressable onPress={start} style={styles.cta}>
        <Text style={styles.ctaText}>Start focus session</Text>
      </Pressable>

      <Text style={styles.sectionLabel}>Partners</Text>
      {partners.length === 0 ? (
        <Text style={styles.muted}>
          No partners yet. Add some from the Friends tab.
        </Text>
      ) : (
        partners.map((p) => (
          <View key={p.id} style={styles.partnerRow}>
            <Text style={styles.partnerName}>{p.name}</Text>
            <Text style={styles.partnerStreak}>
              {p.seededStreak} day{p.seededStreak === 1 ? "" : "s"}
            </Text>
          </View>
        ))
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, backgroundColor: theme.bg },
  content: { padding: 20, gap: 12, paddingBottom: 40 },
  streakCard: {
    backgroundColor: theme.subtle,
    borderColor: theme.border,
    borderWidth: 1,
    borderRadius: 12,
    padding: 20,
  },
  streakLabel: { color: theme.muted, fontSize: 13 },
  streakValue: {
    color: theme.accent,
    fontSize: 48,
    fontWeight: "700",
    marginTop: 4,
  },
  streakUnit: { color: theme.ink, fontSize: 18, fontWeight: "500" },
  sectionLabel: {
    color: theme.ink,
    fontSize: 14,
    fontWeight: "600",
    marginTop: 12,
  },
  row: { flexDirection: "row", gap: 8, flexWrap: "wrap" },
  chip: {
    backgroundColor: theme.subtle,
    borderColor: theme.border,
    borderWidth: 1,
    borderRadius: 8,
    paddingVertical: 10,
    paddingHorizontal: 14,
  },
  chipOn: { backgroundColor: theme.accent, borderColor: theme.accent },
  chipText: { color: theme.ink, fontSize: 14 },
  chipTextOn: { color: "#022c1b", fontWeight: "700" },
  cta: {
    backgroundColor: theme.accent,
    borderRadius: 10,
    padding: 18,
    alignItems: "center",
    marginTop: 8,
  },
  ctaText: { color: "#022c1b", fontSize: 16, fontWeight: "700" },
  partnerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    backgroundColor: theme.subtle,
    borderColor: theme.border,
    borderWidth: 1,
    borderRadius: 8,
    padding: 12,
  },
  partnerName: { color: theme.ink, fontSize: 14 },
  partnerStreak: { color: theme.muted, fontSize: 13 },
  muted: { color: theme.muted, fontSize: 14 },
});
