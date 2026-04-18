import { useState } from "react";
import {
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
  ScrollView,
} from "react-native";
import { useRouter } from "expo-router";
import { theme } from "../lib/theme";
import {
  setOnboarded,
  setDisplayName,
  setPartners,
} from "../lib/storage";
import { SEED_PARTNERS, type Partner } from "../content/seed-partners";

export default function Onboarding() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [picked, setPicked] = useState<Record<string, boolean>>({});

  const toggle = (id: string) =>
    setPicked((p) => ({ ...p, [id]: !p[id] }));

  const canContinue = name.trim().length > 0;

  async function finish() {
    const chosen: Partner[] = SEED_PARTNERS.filter((p) => picked[p.id]);
    await setDisplayName(name.trim());
    await setPartners(chosen);
    await setOnboarded(true);
    router.replace("/(tabs)");
  }

  return (
    <ScrollView
      style={styles.wrap}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
    >
      <Text style={styles.title}>Tether</Text>
      <Text style={styles.subtitle}>
        Focus-session timer with social accountability.
      </Text>

      <View style={styles.disclaimer}>
        <Text style={styles.disclaimerText}>
          Honor-system timer. v1 does not enforce OS-level blocking. Real
          enforcement and real friend-adding are on the roadmap.
        </Text>
      </View>

      <Text style={styles.label}>Display name</Text>
      <TextInput
        value={name}
        onChangeText={setName}
        placeholder="What should we call you?"
        placeholderTextColor={theme.muted}
        style={styles.input}
        autoCapitalize="words"
      />

      <Text style={styles.label}>Add example partners</Text>
      <Text style={styles.hint}>
        These are seeded examples, not real people. Real partners will require
        a backend in a later version.
      </Text>

      {SEED_PARTNERS.map((p) => {
        const on = !!picked[p.id];
        return (
          <Pressable
            key={p.id}
            onPress={() => toggle(p.id)}
            style={[styles.partner, on && styles.partnerOn]}
          >
            <Text style={styles.partnerName}>{p.name}</Text>
            <Text style={styles.partnerMeta}>
              streak {p.seededStreak} · {on ? "added" : "tap to add"}
            </Text>
          </Pressable>
        );
      })}

      <Pressable
        onPress={finish}
        disabled={!canContinue}
        style={[styles.cta, !canContinue && styles.ctaDisabled]}
      >
        <Text style={styles.ctaText}>Continue</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, backgroundColor: theme.bg },
  content: { padding: 24, gap: 12, paddingBottom: 64 },
  title: {
    color: theme.ink,
    fontSize: 36,
    fontWeight: "700",
    letterSpacing: 2,
    marginTop: 24,
  },
  subtitle: { color: theme.muted, fontSize: 16, marginBottom: 12 },
  disclaimer: {
    backgroundColor: theme.subtle,
    borderColor: theme.border,
    borderWidth: 1,
    borderRadius: 8,
    padding: 12,
    marginBottom: 16,
  },
  disclaimerText: { color: theme.muted, fontSize: 13, lineHeight: 18 },
  label: {
    color: theme.ink,
    fontWeight: "600",
    marginTop: 12,
    fontSize: 14,
  },
  hint: { color: theme.muted, fontSize: 12, marginBottom: 4 },
  input: {
    backgroundColor: theme.subtle,
    borderColor: theme.border,
    borderWidth: 1,
    borderRadius: 8,
    color: theme.ink,
    padding: 12,
    fontSize: 16,
  },
  partner: {
    backgroundColor: theme.subtle,
    borderColor: theme.border,
    borderWidth: 1,
    borderRadius: 8,
    padding: 12,
  },
  partnerOn: { borderColor: theme.accent },
  partnerName: { color: theme.ink, fontSize: 15, fontWeight: "600" },
  partnerMeta: { color: theme.muted, fontSize: 12, marginTop: 2 },
  cta: {
    backgroundColor: theme.accent,
    borderRadius: 8,
    padding: 16,
    alignItems: "center",
    marginTop: 24,
  },
  ctaDisabled: { opacity: 0.4 },
  ctaText: { color: "#022c1b", fontSize: 16, fontWeight: "700" },
});
