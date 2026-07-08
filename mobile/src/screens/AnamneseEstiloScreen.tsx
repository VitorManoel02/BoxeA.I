import React, { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";

import { createAnamnese } from "../api/client";
import { getAccessToken } from "../api/session";
import type { RootStackParamList } from "../navigation/types";

const PRIMARY = "#ff3b30";
const BG = "#0b0b0d";
const PANEL = "#17171a";

const STEPS = ["distance", "pressure", "trait"] as const;

const DISTANCE_OPTIONS = [
  { value: "curta", label: "Curta", desc: "Luta de perto, trocando socos" },
  { value: "media", label: "Média", desc: "Equilíbrio entre ataque e espaço" },
  { value: "longa", label: "Longa", desc: "Jab e movimentação à distância" },
];

const PRESSURE_OPTIONS = [
  { value: "avanca", label: "Avanço", desc: "Pressiono e aumento o ritmo" },
  { value: "recua", label: "Recuo", desc: "Crio espaço e observo" },
  { value: "contra-ataca", label: "Contra-ataco", desc: "Espero o erro para revidar" },
];

const TRAIT_OPTIONS = [
  { value: "volume", label: "Volume de socos" },
  { value: "potencia", label: "Potência" },
  { value: "movimentacao", label: "Movimentação" },
  { value: "defesa", label: "Defesa" },
];

function clamp(v: number, lo: number, hi: number) {
  return Math.max(lo, Math.min(hi, v));
}

type Props = {
  navigation: { navigate: (screen: "Home") => void };
  route: { params: { formulario: RootStackParamList["AnamneseEstilo"]["formulario"] } };
};

export default function AnamneseEstiloScreen({ navigation, route }: Props) {
  const { formulario } = route.params;
  const [step, setStep] = useState(0);
  const [distance, setDistance] = useState<string | null>(null);
  const [pressure, setPressure] = useState<string | null>(null);
  const [trait, setTrait] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const stepKey = STEPS[step];
  const canNext = { distance: !!distance, pressure: !!pressure, trait: !!trait }[stepKey];

  const goBack = () => setStep((s) => clamp(s - 1, 0, STEPS.length - 1));

  const finish = async () => {
    setError(null);
    setLoading(true);
    try {
      await createAnamnese(getAccessToken() ?? "", {
        ...formulario,
        preferred_distance: distance as string,
        pressure_behavior: pressure as string,
        predominant_trait: trait as string,
      });
      navigation.navigate("Home");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro inesperado");
    } finally {
      setLoading(false);
    }
  };

  const goNext = () => {
    if (!canNext) return;
    if (step === STEPS.length - 1) {
      finish();
      return;
    }
    setStep((s) => clamp(s + 1, 0, STEPS.length - 1));
  };

  return (
    <View style={styles.screen}>
      <View style={styles.header}>
        <View style={styles.logo}>
          <Text style={styles.logoText}>B</Text>
        </View>
        <Text style={styles.headerTitle}>BoxeAI · Estilo de luta</Text>
      </View>

      <View style={styles.progress}>
        {STEPS.map((s, i) => (
          <View key={s} style={[styles.dot, i === step && styles.dotActive]} />
        ))}
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        {stepKey === "distance" && (
          <View testID="estilo-step-distance" style={styles.stepBlock}>
            <Text style={styles.stepTitle}>Distância preferida de luta</Text>
            <Text style={styles.stepSubtitle}>Como você gosta de se posicionar no ringue</Text>
            <View style={styles.col}>
              {DISTANCE_OPTIONS.map((opt) => (
                <Pressable
                  key={opt.value}
                  testID={`estilo-distance-${opt.value}`}
                  onPress={() => setDistance(opt.value)}
                  style={[styles.optionCard, distance === opt.value && styles.optionCardSelected]}
                >
                  <Text style={styles.optionLabel}>{opt.label}</Text>
                  <Text style={styles.optionDesc}>{opt.desc}</Text>
                </Pressable>
              ))}
            </View>
          </View>
        )}

        {stepKey === "pressure" && (
          <View testID="estilo-step-pressure" style={styles.stepBlock}>
            <Text style={styles.stepTitle}>Como você reage sob pressão?</Text>
            <Text style={styles.stepSubtitle}>Seu instinto quando o adversário avança</Text>
            <View style={styles.col}>
              {PRESSURE_OPTIONS.map((opt) => (
                <Pressable
                  key={opt.value}
                  testID={`estilo-pressure-${opt.value}`}
                  onPress={() => setPressure(opt.value)}
                  style={[styles.optionCard, pressure === opt.value && styles.optionCardSelected]}
                >
                  <Text style={styles.optionLabel}>{opt.label}</Text>
                  <Text style={styles.optionDesc}>{opt.desc}</Text>
                </Pressable>
              ))}
            </View>
          </View>
        )}

        {stepKey === "trait" && (
          <View testID="estilo-step-trait" style={styles.stepBlock}>
            <Text style={styles.stepTitle}>Característica predominante</Text>
            <Text style={styles.stepSubtitle}>O que mais te define dentro do ringue</Text>
            <View style={styles.grid}>
              {TRAIT_OPTIONS.map((opt) => (
                <Pressable
                  key={opt.value}
                  testID={`estilo-trait-${opt.value}`}
                  onPress={() => setTrait(opt.value)}
                  style={[styles.optionCardHalf, trait === opt.value && styles.optionCardSelected]}
                >
                  <Text style={styles.optionLabelHalf}>{opt.label}</Text>
                </Pressable>
              ))}
            </View>
          </View>
        )}

        {!!error && <Text style={styles.errorText}>{error}</Text>}
      </ScrollView>

      <View style={styles.footer}>
        {step > 0 && (
          <Pressable testID="estilo-back" onPress={goBack} style={styles.backBtn}>
            <Text style={styles.backBtnText}>←</Text>
          </Pressable>
        )}
        <Pressable
          testID="estilo-next"
          onPress={goNext}
          disabled={loading}
          style={[styles.nextBtn, !canNext && styles.nextBtnDisabled]}
        >
          <Text style={styles.nextBtnText}>
            {loading ? "Enviando..." : step === STEPS.length - 1 ? "Concluir cadastro" : "Próximo"}
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: BG },
  header: { paddingTop: 58, paddingBottom: 22, paddingHorizontal: 28, alignItems: "center", gap: 10 },
  logo: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(255,59,48,0.16)",
    borderWidth: 1,
    borderColor: PRIMARY,
    alignItems: "center",
    justifyContent: "center",
  },
  logoText: { fontSize: 15, fontWeight: "800", color: PRIMARY },
  headerTitle: { fontSize: 11, letterSpacing: 2, color: "rgba(255,255,255,0.55)", textTransform: "uppercase" },

  progress: { flexDirection: "row", justifyContent: "center", gap: 6, paddingBottom: 4 },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: "rgba(255,255,255,0.18)" },
  dotActive: { backgroundColor: PRIMARY },

  content: { flexGrow: 1, padding: 28, alignItems: "center" },
  stepBlock: { width: "100%", alignItems: "center", gap: 4 },
  stepTitle: { fontSize: 15, fontWeight: "600", letterSpacing: 1.5, color: "#fff", textTransform: "uppercase", textAlign: "center" },
  stepSubtitle: { fontSize: 12, color: "rgba(255,255,255,0.55)", textAlign: "center" },

  col: { gap: 12, width: "100%", marginTop: 20 },
  grid: { flexDirection: "row", flexWrap: "wrap", gap: 12, justifyContent: "center", width: "100%", marginTop: 20 },

  optionCard: {
    width: "100%",
    padding: 18,
    borderRadius: 18,
    backgroundColor: PANEL,
    borderWidth: 1.5,
    borderColor: "rgba(255,255,255,0.1)",
  },
  optionCardHalf: {
    width: "47%",
    paddingVertical: 18,
    paddingHorizontal: 10,
    borderRadius: 18,
    backgroundColor: PANEL,
    borderWidth: 1.5,
    borderColor: "rgba(255,255,255,0.1)",
  },
  optionCardSelected: { backgroundColor: "rgba(255,59,48,0.16)", borderColor: PRIMARY },
  optionLabel: { fontSize: 15, fontWeight: "600", color: "#fff", textAlign: "left" },
  optionDesc: { fontSize: 12, color: "rgba(255,255,255,0.5)", marginTop: 2, textAlign: "left" },
  optionLabelHalf: { fontSize: 13, fontWeight: "600", color: "#fff", textAlign: "center" },

  errorText: { fontSize: 12, color: PRIMARY, marginTop: 16, textAlign: "center" },

  footer: { flexDirection: "row", alignItems: "center", gap: 12, padding: 24 },
  backBtn: {
    width: 52,
    height: 52,
    borderRadius: 18,
    backgroundColor: PANEL,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.12)",
    alignItems: "center",
    justifyContent: "center",
  },
  backBtnText: { fontSize: 18, color: "rgba(255,255,255,0.55)" },
  nextBtn: {
    flex: 1,
    height: 52,
    borderRadius: 18,
    borderWidth: 1.5,
    borderColor: PRIMARY,
    alignItems: "center",
    justifyContent: "center",
  },
  nextBtnDisabled: { opacity: 0.4 },
  nextBtnText: { fontSize: 14, fontWeight: "700", letterSpacing: 1.5, color: PRIMARY, textTransform: "uppercase" },
});
