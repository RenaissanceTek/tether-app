import { useCallback, useState } from "react";
import {
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
  ScrollView,
  Alert,
  Platform,
} from "react-native";
import { useFocusEffect, useRouter } from "expo-router";
import { theme } from "../../lib/theme";
import {
  getDisplayName,
  setDisplayName,
  exportAll,
  resetAll,
} from "../../lib/storage";

export default function Settings() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [exported, setExported] = useState<string | null>(null);

  useFocusEffect(
    useCallback(() => {
      (async () => setName(await getDisplayName()))();
    }, []),
  );

  async function save() {
    await setDisplayName(name.trim());
    confirm("Saved.");
  }

  async function doExport() {
    const json = await exportAll();
    setExported(json);
  }

  async function doReset() {
    const ok = await askConfirm("Reset all local data?");
    if (!ok) return;
    await resetAll();
    router.replace("/onboarding");
  }

  function confirm(msg: string) {
    if (Platform.OS === "web") {
      // web browsers: native alert
      (globalThis as any).alert?.(msg);
    } else {
      Alert.alert(msg);
    }
  }

  function askConfirm(msg: string): Promise<boolean> {
    if (Platform.OS === "web") {
      return Promise.resolve(!!(globalThis as any).confirm?.(msg));
    }
    return new Promise((res) => {
      Alert.alert(msg, undefined, [
        { text: "Cancel", onPress: () => res(false), style: "cancel" },
        { text: "Reset", onPress: () => res(true), style: "destructive" },
      ]);
    });
  }

  return (
    <ScrollView style={styles.wrap} contentContainerStyle={styles.content}>
      <Text style={styles.label}>Display name</Text>
      <TextInput
        value={name}
        onChangeText={setName}
        style={styles.input}
        placeholder="Your name"
        placeholderTextColor={theme.muted}
      />
      <Pressable onPress={save} style={styles.btn}>
        <Text style={styles.btnText}>Save</Text>
      </Pressable>

      <View style={styles.divider} />

      <Text style={styles.label}>Export data</Text>
      <Text style={styles.hint}>Dump a JSON snapshot of local state.</Text>
      <Pressable onPress={doExport} style={styles.btnAlt}>
        <Text style={styles.btnAltText}>Export JSON</Text>
      </Pressable>
      {exported !== null && (
        <ScrollView style={styles.codeBox}>
          <Text style={styles.code} selectable>
            {exported}
          </Text>
        </ScrollView>
      )}

      <View style={styles.divider} />

      <Text style={styles.label}>Reset</Text>
      <Text style={styles.hint}>
        Wipes local data and returns to onboarding.
      </Text>
      <Pressable onPress={doReset} style={styles.btnDanger}>
        <Text style={styles.btnDangerText}>Reset all data</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, backgroundColor: theme.bg },
  content: { padding: 20, gap: 10, paddingBottom: 48 },
  label: { color: theme.ink, fontWeight: "600", fontSize: 14 },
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
  btn: {
    backgroundColor: theme.accent,
    borderRadius: 8,
    padding: 12,
    alignItems: "center",
  },
  btnText: { color: "#022c1b", fontWeight: "700" },
  btnAlt: {
    backgroundColor: theme.subtle,
    borderColor: theme.border,
    borderWidth: 1,
    borderRadius: 8,
    padding: 12,
    alignItems: "center",
  },
  btnAltText: { color: theme.ink, fontWeight: "600" },
  btnDanger: {
    backgroundColor: theme.subtle,
    borderColor: theme.danger,
    borderWidth: 1,
    borderRadius: 8,
    padding: 12,
    alignItems: "center",
  },
  btnDangerText: { color: theme.danger, fontWeight: "600" },
  divider: {
    height: 1,
    backgroundColor: theme.border,
    marginVertical: 16,
  },
  codeBox: {
    backgroundColor: theme.subtle,
    borderColor: theme.border,
    borderWidth: 1,
    borderRadius: 8,
    padding: 12,
    maxHeight: 220,
  },
  code: { color: theme.ink, fontFamily: "Courier", fontSize: 11 },
});
