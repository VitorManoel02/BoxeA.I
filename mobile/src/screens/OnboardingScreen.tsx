import DateTimePicker from "@react-native-community/datetimepicker";
import { Picker } from "@react-native-picker/picker";
import React, { useEffect, useRef, useState } from "react";
import { Animated, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";

import { EXPERIENCE_LEVELS, GOALS, WEIGHT_CATEGORIES, formatDate } from "../constants/boxe";
import type { OnboardingFormulario } from "../navigation/types";

const PRIMARY = "#ff3b30";
const BG = "#0b0b0d";
const PANEL = "#17171a";

const STEPS = [
  "gender",
  "age",
  "height",
  "weight",
  "birthdate",
  "weightClass",
  "hand",
  "experience",
  "goal",
  "injury",
] as const;

type Sex = "masculino" | "feminino";
type Hand = "destro" | "canhoto";

function clamp(v: number, lo: number, hi: number) {
  return Math.max(lo, Math.min(hi, v));
}

function Stepper({
  value,
  minusLabel,
  plusLabel,
  onDec,
  onInc,
  decTestID,
  incTestID,
  valueTestID,
}: {
  value: string;
  minusLabel: string;
  plusLabel: string;
  onDec: () => void;
  onInc: () => void;
  decTestID: string;
  incTestID: string;
  valueTestID: string;
}) {
  const anim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    anim.setValue(0);
    Animated.timing(anim, { toValue: 1, duration: 180, useNativeDriver: true }).start();
  }, [anim, value]);

  const opacity = anim;
  const translateY = anim.interpolate({ inputRange: [0, 1], outputRange: [8, 0] });

  return (
    <View style={styles.stepperRow}>
      <Pressable testID={decTestID} onPress={onDec}>
        <Text style={styles.stepperBtn}>‹</Text>
      </Pressable>
      <Text style={styles.stepperNeighbor}>{minusLabel}</Text>
      <Animated.Text
        testID={valueTestID}
        style={[styles.stepperValue, { opacity, transform: [{ translateY }] }]}
      >
        {value}
      </Animated.Text>
      <Text style={styles.stepperNeighbor}>{plusLabel}</Text>
      <Pressable testID={incTestID} onPress={onInc}>
        <Text style={styles.stepperBtn}>›</Text>
      </Pressable>
    </View>
  );
}

type Props = {
  navigation: {
    navigate: (screen: "AnamneseEstilo", params: { formulario: OnboardingFormulario }) => void;
  };
};

export default function OnboardingScreen({ navigation }: Props) {
  const [step, setStep] = useState(0);
  const [sex, setSex] = useState<Sex | null>(null);
  const [age, setAge] = useState(25);
  const [heightCm, setHeightCm] = useState(170);
  const [heightUnit, setHeightUnit] = useState<"cm" | "ft">("cm");
  const [weightKg, setWeightKg] = useState(65);
  const [weightUnit, setWeightUnit] = useState<"kg" | "lbs">("kg");
  const [birthDate, setBirthDate] = useState("");
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [weightCategory, setWeightCategory] = useState(WEIGHT_CATEGORIES[0].value);
  const [hand, setHand] = useState<Hand | null>(null);
  const [experienceLevel, setExperienceLevel] = useState<
    "iniciante" | "intermediario" | "avancado" | null
  >(null);
  const [goal, setGoal] = useState<
    "perder_peso" | "condicionamento" | "tecnica" | "competir" | null
  >(null);
  const [hasInjury, setHasInjury] = useState<boolean | null>(null);
  const [injuryText, setInjuryText] = useState("");

  const stepKey = STEPS[step];

  const canNext: Record<(typeof STEPS)[number], boolean> = {
    gender: !!sex,
    age: true,
    height: true,
    weight: true,
    birthdate: !!birthDate,
    weightClass: !!weightCategory,
    hand: !!hand,
    experience: !!experienceLevel,
    goal: !!goal,
    injury: hasInjury !== null,
  };

  const goBack = () => setStep((s) => clamp(s - 1, 0, STEPS.length - 1));

  const finish = () => {
    const formulario: OnboardingFormulario = {
      sex: sex as string,
      age,
      height_cm: heightCm,
      weight_kg: weightKg,
      birth_date: birthDate,
      weight_category: weightCategory,
      dominant_hand: hand as string,
      experience_level: experienceLevel as "iniciante" | "intermediario" | "avancado",
      goal: goal as "perder_peso" | "condicionamento" | "tecnica" | "competir",
      has_injury: !!hasInjury,
      injury_history: hasInjury && injuryText ? injuryText : undefined,
    };
    navigation.navigate("AnamneseEstilo", { formulario });
  };

  const goNext = () => {
    if (!canNext[stepKey]) return;
    if (step === STEPS.length - 1) {
      finish();
      return;
    }
    setStep((s) => clamp(s + 1, 0, STEPS.length - 1));
  };

  const ftLabel = (cm: number) => {
    const totalInches = Math.round(cm / 2.54);
    const f = Math.floor(totalInches / 12);
    const i = totalInches % 12;
    return `${f}'${i}"`;
  };

  return (
    <View style={styles.screen}>
      <View style={styles.progress}>
        {STEPS.map((s, i) => (
          <View key={s} style={[styles.dot, i === step && styles.dotActive]} />
        ))}
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        {stepKey === "gender" && (
          <View testID="onboarding-step-gender" style={styles.stepBlock}>
            <Text style={styles.stepTitle}>Selecione seu gênero</Text>
            <View style={styles.row}>
              <Pressable
                testID="onboarding-gender-m"
                onPress={() => setSex("masculino")}
                style={[styles.circleOption, sex === "masculino" && styles.circleOptionSelected]}
              >
                <Text style={styles.circleOptionText}>♂</Text>
              </Pressable>
              <Pressable
                testID="onboarding-gender-f"
                onPress={() => setSex("feminino")}
                style={[styles.circleOption, sex === "feminino" && styles.circleOptionSelected]}
              >
                <Text style={styles.circleOptionText}>♀</Text>
              </Pressable>
            </View>
          </View>
        )}

        {stepKey === "age" && (
          <View testID="onboarding-step-age" style={styles.stepBlock}>
            <Text style={styles.stepTitle}>Idade</Text>
            <Stepper
              value={String(age)}
              minusLabel={String(age - 1)}
              plusLabel={String(age + 1)}
              onDec={() => setAge((a) => clamp(a - 1, 14, 80))}
              onInc={() => setAge((a) => clamp(a + 1, 14, 80))}
              decTestID="onboarding-age-dec"
              incTestID="onboarding-age-inc"
              valueTestID="onboarding-age-value"
            />
          </View>
        )}

        {stepKey === "height" && (
          <View testID="onboarding-step-height" style={styles.stepBlock}>
            <Text style={styles.stepTitle}>Altura</Text>
            <Stepper
              value={heightUnit === "cm" ? String(Math.round(heightCm)) : ftLabel(heightCm)}
              minusLabel={
                heightUnit === "cm" ? String(Math.round(heightCm) - 1) : ftLabel(heightCm - 2.54)
              }
              plusLabel={
                heightUnit === "cm" ? String(Math.round(heightCm) + 1) : ftLabel(heightCm + 2.54)
              }
              onDec={() =>
                setHeightCm((h) => clamp(h - (heightUnit === "cm" ? 1 : 2.54), 120, 220))
              }
              onInc={() =>
                setHeightCm((h) => clamp(h + (heightUnit === "cm" ? 1 : 2.54), 120, 220))
              }
              decTestID="onboarding-height-dec"
              incTestID="onboarding-height-inc"
              valueTestID="onboarding-height-value"
            />
            <Pressable
              testID="onboarding-height-unit-toggle"
              onPress={() => setHeightUnit((u) => (u === "cm" ? "ft" : "cm"))}
            >
              <Text style={styles.unitToggle}>
                Mudar para: {heightUnit === "cm" ? "PÉS E POLEGADAS" : "CENTÍMETROS"}
              </Text>
            </Pressable>
          </View>
        )}

        {stepKey === "weight" && (
          <View testID="onboarding-step-weight" style={styles.stepBlock}>
            <Text style={styles.stepTitle}>Peso</Text>
            <Stepper
              value={String(
                weightUnit === "kg" ? Math.round(weightKg) : Math.round(weightKg / 0.453592)
              )}
              minusLabel={String(
                weightUnit === "kg"
                  ? Math.round(weightKg) - 1
                  : Math.round(weightKg / 0.453592) - 1
              )}
              plusLabel={String(
                weightUnit === "kg"
                  ? Math.round(weightKg) + 1
                  : Math.round(weightKg / 0.453592) + 1
              )}
              onDec={() =>
                setWeightKg((w) => clamp(w - (weightUnit === "kg" ? 1 : 0.453592), 30, 200))
              }
              onInc={() =>
                setWeightKg((w) => clamp(w + (weightUnit === "kg" ? 1 : 0.453592), 30, 200))
              }
              decTestID="onboarding-weight-dec"
              incTestID="onboarding-weight-inc"
              valueTestID="onboarding-weight-value"
            />
            <Pressable
              testID="onboarding-weight-unit-toggle"
              onPress={() => setWeightUnit((u) => (u === "kg" ? "lbs" : "kg"))}
            >
              <Text style={styles.unitToggle}>Mudar para: {weightUnit === "kg" ? "LBS" : "KG"}</Text>
            </Pressable>
          </View>
        )}

        {stepKey === "birthdate" && (
          <View testID="onboarding-step-birthdate" style={styles.stepBlock}>
            <Text style={styles.stepTitle}>Data de nascimento</Text>
            <Pressable
              testID="onboarding-birthdate-trigger"
              style={styles.dateInput}
              onPress={() => setShowDatePicker(true)}
            >
              <Text style={birthDate ? styles.dateValue : styles.datePlaceholder}>
                {birthDate ? formatDate(birthDate) : "Selecionar data"}
              </Text>
            </Pressable>
            {showDatePicker && (
              <DateTimePicker
                testID="onboarding-birthdate-picker"
                value={birthDate ? new Date(`${birthDate}T00:00:00`) : new Date(2000, 0, 1)}
                mode="date"
                display={Platform.OS === "ios" ? "spinner" : "default"}
                maximumDate={new Date()}
                onChange={(_event, selectedDate) => {
                  setShowDatePicker(false);
                  if (selectedDate) {
                    setBirthDate(selectedDate.toISOString().slice(0, 10));
                  }
                }}
              />
            )}
          </View>
        )}

        <View
          testID="onboarding-step-weightClass"
          style={stepKey === "weightClass" ? styles.stepBlock : styles.hiddenStep}
        >
          <Text style={styles.stepTitle}>Categoria de peso</Text>
          <View style={styles.pickerWrapper}>
            <Picker
              testID="onboarding-weight-category-picker"
              selectedValue={weightCategory}
              onValueChange={setWeightCategory}
              style={styles.pickerText}
              dropdownIconColor="#fff"
              mode="dropdown"
            >
              {WEIGHT_CATEGORIES.map((cat) => (
                <Picker.Item key={cat.value} label={cat.label} value={cat.value} color="#000" />
              ))}
            </Picker>
          </View>
        </View>

        {stepKey === "hand" && (
          <View testID="onboarding-step-hand" style={styles.stepBlock}>
            <Text style={styles.stepTitle}>Mão dominante</Text>
            <View style={styles.row}>
              <Pressable
                testID="onboarding-hand-canhoto"
                onPress={() => setHand("canhoto")}
                style={[styles.optionCard, hand === "canhoto" && styles.optionCardSelected]}
              >
                <Text style={styles.optionCardText}>Canhoto</Text>
              </Pressable>
              <Pressable
                testID="onboarding-hand-destro"
                onPress={() => setHand("destro")}
                style={[styles.optionCard, hand === "destro" && styles.optionCardSelected]}
              >
                <Text style={styles.optionCardText}>Destro</Text>
              </Pressable>
            </View>
          </View>
        )}

        {stepKey === "experience" && (
          <View testID="onboarding-step-experience" style={styles.stepBlock}>
            <Text style={styles.stepTitle}>Nível de experiência</Text>
            <View style={styles.col}>
              {EXPERIENCE_LEVELS.map((opt) => (
                <Pressable
                  key={opt.value}
                  testID={`onboarding-experience-${opt.value}`}
                  onPress={() => setExperienceLevel(opt.value)}
                  style={[
                    styles.optionCardWide,
                    experienceLevel === opt.value && styles.optionCardSelected,
                  ]}
                >
                  <Text style={styles.optionCardText}>{opt.label}</Text>
                  <Text style={styles.optionCardDesc}>{opt.desc}</Text>
                </Pressable>
              ))}
            </View>
          </View>
        )}

        {stepKey === "goal" && (
          <View testID="onboarding-step-goal" style={styles.stepBlock}>
            <Text style={styles.stepTitle}>Objetivo do treino</Text>
            <View style={styles.grid}>
              {GOALS.map((opt) => (
                <Pressable
                  key={opt.value}
                  testID={`onboarding-goal-${opt.value}`}
                  onPress={() => setGoal(opt.value)}
                  style={[styles.optionCardHalf, goal === opt.value && styles.optionCardSelected]}
                >
                  <Text style={styles.optionCardTextSmall}>{opt.label}</Text>
                </Pressable>
              ))}
            </View>
          </View>
        )}

        {stepKey === "injury" && (
          <View testID="onboarding-step-injury" style={styles.stepBlock}>
            <Text style={styles.stepTitle}>Histórico de lesões</Text>
            <View style={styles.row}>
              <Pressable
                testID="onboarding-injury-sim"
                onPress={() => setHasInjury(true)}
                style={[styles.optionCard, hasInjury === true && styles.optionCardSelected]}
              >
                <Text style={styles.optionCardText}>Sim</Text>
              </Pressable>
              <Pressable
                testID="onboarding-injury-nao"
                onPress={() => {
                  setHasInjury(false);
                  setInjuryText("");
                }}
                style={[styles.optionCard, hasInjury === false && styles.optionCardSelected]}
              >
                <Text style={styles.optionCardText}>Não</Text>
              </Pressable>
            </View>
            {hasInjury === true && (
              <TextInput
                testID="onboarding-injury-text"
                placeholder="Descreva brevemente (opcional)"
                placeholderTextColor="#666"
                value={injuryText}
                onChangeText={setInjuryText}
                multiline
                style={styles.textarea}
              />
            )}
          </View>
        )}
      </ScrollView>

      <View style={styles.footer}>
        {step > 0 && (
          <Pressable testID="onboarding-back" onPress={goBack} style={styles.backBtn}>
            <Text style={styles.backBtnText}>←</Text>
          </Pressable>
        )}
        <Pressable
          testID="onboarding-next"
          onPress={goNext}
          style={[styles.nextBtn, !canNext[stepKey] && styles.nextBtnDisabled]}
        >
          <Text style={styles.nextBtnText}>
            {step === STEPS.length - 1 ? "Começar treino" : "Próximo"}
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: BG },
  progress: { flexDirection: "row", justifyContent: "center", gap: 6, paddingTop: 18 },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: "rgba(255,255,255,0.18)" },
  dotActive: { backgroundColor: PRIMARY },
  content: { flexGrow: 1, alignItems: "center", justifyContent: "center", padding: 28 },
  stepBlock: { width: "100%", alignItems: "center", gap: 16 },
  hiddenStep: { display: "none" },
  stepTitle: { fontSize: 15, fontWeight: "700", letterSpacing: 1, color: "#fff", textTransform: "uppercase" },
  row: { flexDirection: "row", gap: 14 },
  col: { gap: 12, width: "100%" },
  grid: { flexDirection: "row", flexWrap: "wrap", gap: 12, justifyContent: "center" },

  circleOption: {
    width: 76,
    height: 76,
    borderRadius: 38,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(255,255,255,0.08)",
    borderWidth: 2,
    borderColor: "rgba(255,255,255,0.25)",
  },
  circleOptionSelected: { backgroundColor: "rgba(255,59,48,0.16)", borderColor: PRIMARY },
  circleOptionText: { fontSize: 28, color: "#fff" },

  stepperRow: { flexDirection: "row", alignItems: "center", gap: 26 },
  stepperBtn: { fontSize: 22, color: "rgba(255,255,255,0.55)", padding: 8 },
  stepperValue: { fontSize: 38, fontWeight: "700", color: PRIMARY, minWidth: 56, textAlign: "center" },
  stepperNeighbor: {
    fontSize: 22,
    color: "rgba(255,255,255,0.35)",
    minWidth: 36,
    textAlign: "center",
  },
  unitToggle: { fontSize: 12, color: "rgba(255,255,255,0.55)" },

  dateInput: {
    width: "100%",
    borderWidth: 1.5,
    borderColor: PRIMARY,
    borderRadius: 14,
    padding: 16,
    backgroundColor: PANEL,
  },
  dateValue: { fontSize: 16, color: "#fff" },
  datePlaceholder: { fontSize: 16, color: "#666" },

  pickerWrapper: {
    width: "100%",
    borderWidth: 1.5,
    borderColor: PRIMARY,
    borderRadius: 14,
    backgroundColor: PANEL,
    overflow: "hidden",
  },
  pickerText: { color: "#fff" },

  optionCard: {
    flex: 1,
    paddingVertical: 22,
    paddingHorizontal: 12,
    borderRadius: 18,
    backgroundColor: PANEL,
    borderWidth: 1.5,
    borderColor: "rgba(255,255,255,0.1)",
    alignItems: "center",
  },
  optionCardWide: {
    width: "100%",
    padding: 16,
    borderRadius: 18,
    backgroundColor: PANEL,
    borderWidth: 1.5,
    borderColor: "rgba(255,255,255,0.1)",
  },
  optionCardHalf: {
    width: "47%",
    paddingVertical: 18,
    paddingHorizontal: 8,
    borderRadius: 18,
    backgroundColor: PANEL,
    borderWidth: 1.5,
    borderColor: "rgba(255,255,255,0.1)",
  },
  optionCardSelected: { backgroundColor: "rgba(255,59,48,0.16)", borderColor: PRIMARY },
  optionCardText: { fontSize: 15, fontWeight: "600", color: "#fff" },
  optionCardTextSmall: { fontSize: 13, fontWeight: "600", color: "#fff", textAlign: "center" },
  optionCardDesc: { fontSize: 12, color: "rgba(255,255,255,0.55)", marginTop: 2 },

  textarea: {
    width: "100%",
    marginTop: 16,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.12)",
    borderRadius: 14,
    padding: 14,
    color: "#fff",
    backgroundColor: PANEL,
    minHeight: 80,
    textAlignVertical: "top",
  },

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
