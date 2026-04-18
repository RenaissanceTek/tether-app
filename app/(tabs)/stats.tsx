import { useCallback, useState } from "react";
import { View, Text, StyleSheet, ScrollView } from "react-native";
import { useFocusEffect } from "expo-router";
import { theme } from "../../lib/theme";
import { getSessions } from "../../lib/storage";
import {
  computeStreak,
  bestStreak,
  dayKey,
  type Session,
} from "../../lib/session";

const DAY = 86400000;

export default function Stats() {
  const [sessions, setSessions] = useState<Session[]>([]);

  useFocusEffect(
    useCallback(() => {
      (async () => setSessions(await getSessions()))();
    }, []),
  );

  const now = Date.now();
  const completedDays = new Set(
    sessions.filter((s) => s.completed).map((s) => dayKey(s.endedAt)),
  );

  const grid: { key: string; label: string; filled: boolean }[] = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date(now - i * DAY);
    const key = dayKey(d.getTime());
    grid.push({
      key,
      label: d.toLocaleDateString(undefined, { weekday: "short" }),
      filled: completedDays.has(key),
    });
  }

  const current = computeStreak(sessions, now);
  const best = bestStreak(sessions);
  const totalCompleted = sessions.filter((s) => s.completed).length;

  return (
    <ScrollView style={styles.wrap} contentContainerStyle={styles.content}>
      <View style={styles.row}>
        <View style={styles.card}>
          <Text style={styles.cardLabel}>Current streak</Text>
          <Text style={styles.cardValue}>{current}</Text>
        </View>
        <View style={styles.card}>
          <Text style={styles.cardLabel}>Best streak</Text>
          <Text style={styles.cardValue}>{best}</Text>
        </View>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardLabel}>Sessions completed</Text>
        <Text style={styles.cardValue}>{totalCompleted}</Text>
      </View>

      <Text style={styles.sectionLabel}>Last 7 days</Text>
      <View style={styles.grid}>
        {grid.map((g) => (
          <View key={g.key} style={styles.cell}>
            <View
              style={[
                styles.box,
                g.filled ? styles.boxFilled : styles.boxEmpty,
              ]}
            />
            <Text style={styles.cellLabel}>{g.label}</Text>
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, backgroundColor: theme.bg },
  content: { padding: 20, gap: 12, paddingBottom: 40 },
  row: { flexDirection: "row", gap: 12 },
  card: {
    flex: 1,
    backgroundColor: theme.subtle,
    borderColor: theme.border,
    borderWidth: 1,
    borderRadius: 10,
    padding: 16,
  },
  cardLabel: { color: theme.muted, fontSize: 12 },
  cardValue: {
    color: theme.ink,
    fontSize: 32,
    fontWeight: "700",
    marginTop: 4,
  },
  sectionLabel: {
    color: theme.ink,
    fontSize: 14,
    fontWeight: "600",
    marginTop: 16,
  },
  grid: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 8,
  },
  cell: { alignItems: "center", gap: 6 },
  box: { width: 36, height: 36, borderRadius: 6, borderWidth: 1 },
  boxFilled: { backgroundColor: theme.accent, borderColor: theme.accent },
  boxEmpty: { backgroundColor: theme.subtle, borderColor: theme.border },
  cellLabel: { color: theme.muted, fontSize: 11 },
});
