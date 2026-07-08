import React, { useEffect, useState } from "react";
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";

import { getMyAnamnese } from "../api/client";
import { getAccessToken } from "../api/session";
import { experienceLabel, formatDate, label, WEIGHT_CATEGORY_LABEL } from "../constants/boxe";
import type { AnamneseOut } from "../api/types";

type Props = {
  navigation?: { navigate: (screen: "GravarAnalise" | "Onboarding") => void };
};

export default function HomeScreen({ navigation }: Props) {
  const [anamnese, setAnamnese] = useState<AnamneseOut | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getMyAnamnese(getAccessToken() ?? "")
      .then(setAnamnese)
      .catch((e: Error) => setError(e.message));
  }, []);

  if (error) {
    return (
      <View style={styles.center}>
        <Text style={styles.errorText}>{error}</Text>
      </View>
    );
  }

  if (!anamnese) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={PRIMARY} />
        <Text style={styles.loadingText}>Carregando perfil...</Text>
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.header}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>🥊</Text>
        </View>
        <Text style={styles.headerTitle}>Perfil do Lutador</Text>
        <Text style={styles.headerSub}>{WEIGHT_CATEGORY_LABEL[anamnese.weight_category] ?? anamnese.weight_category}</Text>
      </View>

      <Section title="Dados Pessoais">
        <Row label="Data de nascimento" value={formatDate(anamnese.birth_date)} />
        <Row label="Idade" value={`${anamnese.age} anos`} />
        <Row label="Sexo" value={label(anamnese.sex)} />
        <Row label="Mão dominante" value={label(anamnese.dominant_hand)} />
        <Row label="Objetivo" value={label(anamnese.goal)} />
        {anamnese.injury_history ? (
          <Row label="Histórico de lesões" value={anamnese.injury_history} />
        ) : null}
      </Section>

      <Section title="Medidas & Experiência">
        <Row label="Peso" value={`${anamnese.weight_kg} kg`} />
        <Row label="Altura" value={`${anamnese.height_cm} cm`} />
        <Row label="Categoria" value={WEIGHT_CATEGORY_LABEL[anamnese.weight_category] ?? anamnese.weight_category} />
        <Row label="Experiência" value={experienceLabel(anamnese.experience_level)} />
      </Section>

      <Section title="Estilo de Luta">
        <StyleCard
          icon="📏"
          question="Distância preferida"
          answer={label(anamnese.preferred_distance)}
        />
        <StyleCard
          icon="💥"
          question="Comportamento sob pressão"
          answer={label(anamnese.pressure_behavior)}
        />
        <StyleCard
          icon="⭐"
          question="Característica predominante"
          answer={label(anamnese.predominant_trait)}
        />
      </Section>

      {navigation && (
        <Pressable
          testID="analisar-tecnica"
          style={({ pressed }) => [styles.analyzeBtn, pressed && styles.analyzeBtnPressed]}
          onPress={() => navigation.navigate("GravarAnalise")}
        >
          <Text style={styles.analyzeBtnText}>🎥  Analisar minha técnica</Text>
        </Pressable>
      )}

      {navigation && (
        <Pressable
          testID="refazer-anamnese"
          style={({ pressed }) => [styles.redoBtn, pressed && styles.redoBtnPressed]}
          onPress={() => navigation.navigate("Onboarding")}
        >
          <Text style={styles.redoBtnText}>Refazer anamnese</Text>
        </Pressable>
      )}
    </ScrollView>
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

function Row({ label: lbl, value }: { label: string; value: string }) {
  return (
    <View style={styles.row}>
      <Text style={styles.rowLabel}>{lbl}</Text>
      <Text style={styles.rowValue}>{value}</Text>
    </View>
  );
}

function StyleCard({ icon, question, answer }: { icon: string; question: string; answer: string }) {
  return (
    <View style={styles.styleCard}>
      <Text style={styles.styleIcon}>{icon}</Text>
      <View style={styles.styleCardText}>
        <Text style={styles.styleQuestion}>{question}</Text>
        <Text style={styles.styleAnswer}>{answer}</Text>
      </View>
    </View>
  );
}

const PRIMARY = "#C62828";
const PRIMARY_LIGHT = "#FFEBEE";

const styles = StyleSheet.create({
  center: { flex: 1, justifyContent: "center", alignItems: "center", gap: 12, padding: 24 },
  loadingText: { color: "#666", fontSize: 15, marginTop: 8 },
  errorText: { color: PRIMARY, fontSize: 15, textAlign: "center" },
  container: { paddingBottom: 40, backgroundColor: "#f5f5f5" },
  analyzeBtn: {
    marginHorizontal: 16,
    marginTop: 12,
    backgroundColor: PRIMARY,
    borderRadius: 10,
    paddingVertical: 16,
    alignItems: "center",
  },
  analyzeBtnPressed: { backgroundColor: "#8E0000" },
  analyzeBtnText: { color: "#fff", fontWeight: "700", fontSize: 15 },

  redoBtn: {
    marginHorizontal: 16,
    marginTop: 12,
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: "center",
    borderWidth: 1.5,
    borderColor: PRIMARY,
  },
  redoBtnPressed: { backgroundColor: PRIMARY_LIGHT },
  redoBtnText: { color: PRIMARY, fontWeight: "700", fontSize: 14 },

  header: {
    backgroundColor: PRIMARY,
    alignItems: "center",
    paddingVertical: 32,
    paddingHorizontal: 20,
    gap: 8,
  },
  avatar: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: "rgba(255,255,255,0.2)",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 4,
  },
  avatarText: { fontSize: 36 },
  headerTitle: { fontSize: 22, fontWeight: "700", color: "#fff" },
  headerSub: { fontSize: 14, color: "rgba(255,255,255,0.85)" },

  section: { marginTop: 20, paddingHorizontal: 16 },
  sectionTitle: {
    fontSize: 13,
    fontWeight: "700",
    color: "#888",
    textTransform: "uppercase",
    letterSpacing: 0.8,
    marginBottom: 8,
  },
  sectionCard: {
    backgroundColor: "#fff",
    borderRadius: 12,
    overflow: "hidden",
    elevation: 1,
    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
  },

  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 13,
    paddingHorizontal: 16,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: "#eee",
  },
  rowLabel: { fontSize: 14, color: "#555", flex: 1 },
  rowValue: { fontSize: 14, fontWeight: "600", color: "#1a1a1a", flexShrink: 1, textAlign: "right" },

  styleCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: "#eee",
  },
  styleIcon: { fontSize: 28 },
  styleCardText: { flex: 1 },
  styleQuestion: { fontSize: 12, color: "#888", marginBottom: 2 },
  styleAnswer: { fontSize: 15, fontWeight: "700", color: PRIMARY },
});
