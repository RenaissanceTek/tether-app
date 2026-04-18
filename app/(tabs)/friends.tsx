import { useCallback, useState } from "react";
import { View, Text, Pressable, StyleSheet, ScrollView } from "react-native";
import { useFocusEffect } from "expo-router";
import { theme } from "../../lib/theme";
import { getPartners } from "../../lib/storage";
import type { Partner } from "../../content/seed-partners";

export default function Friends() {
  const [partners, setPartners] = useState<Partner[]>([]);

  useFocusEffect(
    useCallback(() => {
      (async () => setPartners(await getPartners()))();
    }, []),
  );

  return (
    <ScrollView style={styles.wrap} contentContainerStyle={styles.content}>
      <View style={styles.notice}>
        <Text style={styles.noticeText}>
          Partners shown are seeded examples. Real adding requires a backend
          and is on the roadmap.
        </Text>
      </View>

      {partners.length === 0 ? (
        <Text style={styles.muted}>You haven't added any partners yet.</Text>
      ) : (
        partners.map((p) => (
          <View key={p.id} style={styles.row}>
            <View>
              <Text style={styles.name}>{p.name}</Text>
              <Text style={styles.sub}>seeded example partner</Text>
            </View>
            <Text style={styles.streak}>
              {p.seededStreak} day{p.seededStreak === 1 ? "" : "s"}
            </Text>
          </View>
        ))
      )}

      <Pressable disabled style={[styles.cta, styles.ctaDisabled]}>
        <Text style={styles.ctaText}>Add partner — coming soon</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, backgroundColor: theme.bg },
  content: { padding: 20, gap: 12, paddingBottom: 40 },
  notice: {
    backgroundColor: theme.subtle,
    borderColor: theme.border,
    borderWidth: 1,
    borderRadius: 8,
    padding: 12,
  },
  noticeText: { color: theme.muted, fontSize: 13, lineHeight: 18 },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: theme.subtle,
    borderColor: theme.border,
    borderWidth: 1,
    borderRadius: 8,
    padding: 14,
  },
  name: { color: theme.ink, fontSize: 15, fontWeight: "600" },
  sub: { color: theme.muted, fontSize: 12, marginTop: 2 },
  streak: { color: theme.accent, fontSize: 14, fontWeight: "600" },
  cta: {
    borderRadius: 8,
    padding: 14,
    alignItems: "center",
    marginTop: 12,
    borderColor: theme.border,
    borderWidth: 1,
    backgroundColor: theme.subtle,
  },
  ctaDisabled: { opacity: 0.7 },
  ctaText: { color: theme.muted, fontSize: 14 },
  muted: { color: theme.muted, fontSize: 14 },
});
