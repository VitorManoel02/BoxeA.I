import React, { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";

import { createAnamnese } from "../api/client";
import { getAccessToken } from "../api/session";
import type { RootStackParamList } from "../navigation/types";

const QUESTIONS: Array<{
  key: "preferred_distance" | "pressure_behavior" | "predominant_trait";
  label: string;
  options: Array<{ value: string; label: string }>;
}> = [
  {
    key: "preferred_distance",
    label: "Distância preferida de luta",
    options: [
      { value: "curta", label: "Curta" },
      { value: "media", label: "Média" },
      { value: "longa", label: "Longa" },
    ],
  },
  {
    key: "pressure_behavior",
    label: "Como você reage sob pressão?",
    options: [
      { value: "avanca", label: "Avança" },
      { value: "recua", label: "Recua" },
      { value: "contra-ataca", label: "Contra-ataca" },
    ],
  },
  {
    key: "predominant_trait",
    label: "Característica predominante",
    options: [
      { value: "volume", label: "Volume de socos" },
      { value: "potencia", label: "Potência" },
      { value: "movimentacao", label: "Movimentação" },
      { value: "defesa", label: "Defesa" },
    ],
  },
];

type Selections = {
  preferred_distance: string | null;
  pressure_behavior: string | null;
  predominant_trait: string | null;
};

type Props = {
  navigation: { navigate: (screen: "Home") => void };
  route: { params: { formulario: RootStackParamList["AnamneseEstilo"]["formulario"] } };
};

export default function AnamneseEstiloScreen({ navigation, route }: Props) {
  const { formulario } = route.params;
  const [selections, setSelections] = useState<Selections>({
    preferred_distance: null,
    pressure_behavior: null,
    predominant_trait: null,
  });
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const select = (key: keyof Selections, value: string) =>
    setSelections((prev) => ({ ...prev, [key]: value }));

  const handleSubmit = async () => {
    const { preferred_distance, pressure_behavior, predominant_trait } = selections;
    if (!preferred_distance || !pressure_behavior || !predominant_trait) {
      setError("Responda todas as perguntas antes de continuar");
      return;
    }
    setError(null);
    setLoading(true);

    try {
      await createAnamnese(getAccessToken() ?? "", {
        ...formulario,
        preferred_distance,
        pressure_behavior,
        predominant_trait,
      });
      navigation.navigate("Home");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro inesperado");
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Anamnese — Estilo de Luta</Text>
      <Text style={styles.subtitle}>
        Suas respostas ajudarão a personalizar o treino. Escolha uma opção por pergunta.
      </Text>

      {QUESTIONS.map((question) => (
        <View key={question.key} style={styles.questionBlock}>
          <Text style={styles.questionLabel}>{question.label}</Text>
          <View style={styles.optionsGrid}>
            {question.options.map(({ value, label }) => {
              const selected = selections[question.key] === value;
              return (
                <Pressable
                  key={value}
                  testID={`estilo-${question.key}-${value}`}
                  onPress={() => select(question.key, value)}
                  style={({ pressed }) => [
                    styles.optionCard,
                    selected && styles.optionCardSelected,
                    pressed && !selected && styles.optionCardPressed,
                  ]}
                >
                  <View style={[styles.optionDot, selected && styles.optionDotSelected]} />
                  <Text style={[styles.optionLabel, selected && styles.optionLabelSelected]}>
                    {label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>
      ))}

      {error && <Text style={styles.error}>{error}</Text>}

      <Pressable
        testID="anamnese-estilo-submit"
        onPress={handleSubmit}
        disabled={loading}
        style={({ pressed }) => [styles.submitBtn, pressed && styles.submitBtnPressed]}
      >
        <Text style={styles.submitText}>{loading ? "Enviando..." : "Concluir"}</Text>
      </Pressable>
    </ScrollView>
  );
}

const PRIMARY = "#C62828";
const PRIMARY_DARK = "#8E0000";
const PRIMARY_DIM = "#FFEBEE";

const styles = StyleSheet.create({
  container: { padding: 20, paddingBottom: 40, backgroundColor: "#fff" },
  title: { fontSize: 20, fontWeight: "700", marginBottom: 6, color: "#1a1a1a" },
  subtitle: { fontSize: 13, color: "#666", marginBottom: 24, lineHeight: 18 },
  questionBlock: { marginBottom: 28 },
  questionLabel: { fontSize: 15, fontWeight: "600", color: "#222", marginBottom: 12 },
  optionsGrid: { gap: 10 },
  optionCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: "#e0e0e0",
    backgroundColor: "#fafafa",
  },
  optionCardSelected: {
    backgroundColor: PRIMARY_DIM,
    borderColor: PRIMARY,
  },
  optionCardPressed: {
    backgroundColor: "#eeeeee",
    borderColor: "#bdbdbd",
  },
  optionDot: {
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 2,
    borderColor: "#bbb",
    backgroundColor: "#fff",
  },
  optionDotSelected: {
    borderColor: PRIMARY,
    backgroundColor: PRIMARY,
  },
  optionLabel: { fontSize: 15, color: "#444", fontWeight: "500" },
  optionLabelSelected: { color: PRIMARY_DARK, fontWeight: "700" },
  error: { color: PRIMARY, fontSize: 13, marginBottom: 16, textAlign: "center" },
  submitBtn: {
    marginTop: 12,
    backgroundColor: PRIMARY,
    borderRadius: 10,
    paddingVertical: 16,
    alignItems: "center",
  },
  submitBtnPressed: { backgroundColor: PRIMARY_DARK },
  submitText: { color: "#fff", fontSize: 16, fontWeight: "700" },
});
