import React, { useEffect, useState } from "react";
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";

import { getMe, getMyAnamnese } from "../api/client";
import { getAccessToken } from "../api/session";
import { experienceLabel, formatDate, label, WEIGHT_CATEGORY_LABEL } from "../constants/boxe";
import type { AnamneseOut, UserOut } from "../api/types";

const PRIMARY = "#ff3b30";
const BG = "#0b0b0d";
const PANEL = "#17171a";

type Props = {
  navigation?: { navigate: (screen: "GravarAnalise" | "Onboarding" | "PlanoTreino") => void };
};

function initialsFor(name: string) {
  return (
    name
      .trim()
      .split(/\s+/)
      .map((w) => w[0])
      .slice(0, 2)
      .join("")
      .toUpperCase() || "B"
  );
}

export default function HomeScreen({ navigation }: Props) {
  const [user, setUser] = useState<UserOut | null>(null);
  const [anamnese, setAnamnese] = useState<AnamneseOut | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const token = getAccessToken() ?? "";
    Promise.all([getMe(token), getMyAnamnese(token)])
      .then(([userData, anamneseData]) => {
        setUser(userData);
        setAnamnese(anamneseData);
      })
      .catch((e: Error) => setError(e.message));
  }, []);

  if (error) {
    return (
      <View style={styles.center}>
        <Text style={styles.errorText}>{error}</Text>
      </View>
    );
  }

  if (!anamnese || !user) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={PRIMARY} />
        <Text style={styles.loadingText}>Carregando perfil...</Text>
      </View>
    );
  }

  const injuryValue = anamnese.has_injury ? anamnese.injury_history || "Sim" : "Não";

  return (
    <View style={styles.screen}>
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.photo} />

        <View style={styles.avatarBlock}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{initialsFor(user.name)}</Text>
          </View>
          <Text style={styles.name}>{user.name}</Text>
          <Text style={styles.email}>{user.email}</Text>
        </View>

        <View style={styles.content}>
          <Section title="Perfil físico">
            <Row label="Gênero" value={label(anamnese.sex)} />
            <Row label="Idade" value={`${anamnese.age} anos`} />
            <Row label="Altura" value={`${anamnese.height_cm} cm`} />
            <Row label="Peso" value={`${anamnese.weight_kg} kg`} />
            <Row label="Data de nascimento" value={formatDate(anamnese.birth_date)} isLast />
          </Section>

          <Section title="Perfil de boxe">
            <Row
              label="Categoria de peso"
              value={WEIGHT_CATEGORY_LABEL[anamnese.weight_category] ?? anamnese.weight_category}
            />
            <Row label="Mão dominante" value={label(anamnese.dominant_hand)} />
            <Row label="Experiência" value={experienceLabel(anamnese.experience_level)} />
            <Row label="Objetivo" value={label(anamnese.goal)} />
            <Row label="Lesões" value={injuryValue} isLast />
          </Section>

          <Section title="Estilo de luta">
            <Row label="Distância preferida" value={label(anamnese.preferred_distance)} />
            <Row label="Sob pressão" value={label(anamnese.pressure_behavior)} />
            <Row label="Característica" value={label(anamnese.predominant_trait)} isLast />
          </Section>
        </View>
      </ScrollView>

      {navigation && (
        <View style={styles.footer}>
          <Pressable
            testID="comecar-treinar"
            style={({ pressed }) => [styles.ctaBtn, pressed && styles.ctaBtnPressed]}
            onPress={() => navigation.navigate("GravarAnalise")}
          >
            <Text style={styles.ctaBtnText}>Começar a treinar</Text>
          </Pressable>

          <Pressable
            testID="ver-plano-treino"
            style={({ pressed }) => [styles.redoBtn, pressed && styles.redoBtnPressed]}
            onPress={() => navigation.navigate("PlanoTreino")}
          >
            <Text style={styles.redoBtnText}>Ver meu plano de treino</Text>
          </Pressable>

          <Pressable
            testID="refazer-anamnese"
            style={({ pressed }) => [styles.redoBtn, pressed && styles.redoBtnPressed]}
            onPress={() => navigation.navigate("Onboarding")}
          >
            <Text style={styles.redoBtnText}>Refazer anamnese</Text>
          </Pressable>
        </View>
      )}
    </View>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{title}</Text>
      <View style={styles.sectionCard}>{children}</View>
    </View>
  );
}

function Row({ label: lbl, value, isLast }: { label: string; value: string; isLast?: boolean }) {
  return (
    <View style={[styles.row, isLast && styles.rowLast]}>
      <Text style={styles.rowLabel}>{lbl}</Text>
      <Text style={styles.rowValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: BG },
  center: { flex: 1, justifyContent: "center", alignItems: "center", gap: 12, padding: 24, backgroundColor: BG },
  loadingText: { color: "rgba(255,255,255,0.6)", fontSize: 15, marginTop: 8 },
  errorText: { color: PRIMARY, fontSize: 15, textAlign: "center" },
  container: { paddingBottom: 20 },

  photo: {
    height: 140,
    backgroundColor: "#232326",
  },
  avatarBlock: { alignItems: "center", gap: 4, marginTop: -40 },
  avatar: {
    width: 76,
    height: 76,
    borderRadius: 38,
    backgroundColor: PANEL,
    borderWidth: 3,
    borderColor: PRIMARY,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: { fontSize: 26, fontWeight: "800", color: PRIMARY },
  name: { fontSize: 18, fontWeight: "700", color: "#fff", marginTop: 8 },
  email: { fontSize: 12, color: "rgba(255,255,255,0.5)" },

  content: { paddingHorizontal: 24, paddingTop: 20 },
  section: { marginBottom: 20 },
  sectionTitle: {
    fontSize: 11,
    letterSpacing: 1.5,
    color: PRIMARY,
    textTransform: "uppercase",
    fontWeight: "700",
    marginBottom: 10,
  },
  sectionCard: { backgroundColor: PANEL, borderRadius: 16, overflow: "hidden" },

  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 12,
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(255,255,255,0.06)",
  },
  rowLast: { borderBottomWidth: 0 },
  rowLabel: { fontSize: 13, color: "rgba(255,255,255,0.55)" },
  rowValue: { fontSize: 13, fontWeight: "600", color: "#fff", textAlign: "right" },

  footer: { padding: 24, paddingTop: 12, gap: 10 },
  ctaBtn: {
    height: 54,
    borderRadius: 18,
    backgroundColor: PRIMARY,
    alignItems: "center",
    justifyContent: "center",
  },
  ctaBtnPressed: { backgroundColor: "#e0102e" },
  ctaBtnText: { fontSize: 14, fontWeight: "800", letterSpacing: 1.5, color: BG, textTransform: "uppercase" },

  redoBtn: {
    height: 48,
    borderRadius: 18,
    borderWidth: 1.5,
    borderColor: PRIMARY,
    alignItems: "center",
    justifyContent: "center",
  },
  redoBtnPressed: { backgroundColor: "rgba(255,59,48,0.12)" },
  redoBtnText: { fontSize: 13, fontWeight: "700", color: PRIMARY },
});
