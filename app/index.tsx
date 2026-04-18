import { useEffect } from "react";
import { View, Text, ActivityIndicator, StyleSheet } from "react-native";
import { useRouter } from "expo-router";
import { getOnboarded } from "../lib/storage";
import { theme } from "../lib/theme";

export default function Gate() {
  const router = useRouter();

  useEffect(() => {
    (async () => {
      const done = await getOnboarded();
      router.replace(done ? "/(tabs)" : "/onboarding");
    })();
  }, [router]);

  return (
    <View style={styles.wrap}>
      <Text style={styles.title}>Tether</Text>
      <ActivityIndicator color={theme.accent} />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flex: 1,
    backgroundColor: theme.bg,
    alignItems: "center",
    justifyContent: "center",
    gap: 16,
  },
  title: {
    color: theme.ink,
    fontSize: 32,
    fontWeight: "700",
    letterSpacing: 2,
  },
});
