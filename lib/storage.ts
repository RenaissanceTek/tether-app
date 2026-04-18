import AsyncStorage from "@react-native-async-storage/async-storage";
import type { Session } from "./session";
import type { Partner } from "../content/seed-partners";

const K = {
  onboarded: "tether:v1:onboarded",
  displayName: "tether:v1:displayName",
  partners: "tether:v1:partners",
  sessions: "tether:v1:sessions",
};

export async function getOnboarded(): Promise<boolean> {
  const v = await AsyncStorage.getItem(K.onboarded);
  return v === "1";
}

export async function setOnboarded(v: boolean): Promise<void> {
  await AsyncStorage.setItem(K.onboarded, v ? "1" : "0");
}

export async function getDisplayName(): Promise<string> {
  return (await AsyncStorage.getItem(K.displayName)) ?? "";
}

export async function setDisplayName(name: string): Promise<void> {
  await AsyncStorage.setItem(K.displayName, name);
}

export async function getPartners(): Promise<Partner[]> {
  const raw = await AsyncStorage.getItem(K.partners);
  if (!raw) return [];
  try {
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

export async function setPartners(partners: Partner[]): Promise<void> {
  await AsyncStorage.setItem(K.partners, JSON.stringify(partners));
}

export async function getSessions(): Promise<Session[]> {
  const raw = await AsyncStorage.getItem(K.sessions);
  if (!raw) return [];
  try {
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

export async function appendSession(s: Session): Promise<Session[]> {
  const all = await getSessions();
  const next = [...all, s];
  await AsyncStorage.setItem(K.sessions, JSON.stringify(next));
  return next;
}

export async function resetAll(): Promise<void> {
  await AsyncStorage.multiRemove([
    K.onboarded,
    K.displayName,
    K.partners,
    K.sessions,
  ]);
}

export async function exportAll(): Promise<string> {
  const [onboarded, displayName, partners, sessions] = await Promise.all([
    getOnboarded(),
    getDisplayName(),
    getPartners(),
    getSessions(),
  ]);
  return JSON.stringify(
    { version: "v1", onboarded, displayName, partners, sessions },
    null,
    2,
  );
}
