import { zodResolver } from "@hookform/resolvers/zod";
import DateTimePicker from "@react-native-community/datetimepicker";
import { Picker } from "@react-native-picker/picker";
import React, { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import {
  Button,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { z } from "zod";

import { formatDate, WEIGHT_CATEGORIES } from "../constants/boxe";
import type { RootStackParamList } from "../navigation/types";

const positiveNumber = (message: string) =>
  z
    .string()
    .min(1, message)
    .transform((value) => Number(value))
    .refine((value) => !isNaN(value) && value > 0, message);

const nonNegativeInt = (message: string) =>
  z
    .string()
    .min(1, message)
    .transform((value) => Number(value))
    .refine((value) => Number.isInteger(value) && value >= 0, message);

const schema = z.object({
  birth_date: z.string().min(1, "Informe a data de nascimento"),
  sex: z.string().min(1, "Informe o sexo"),
  weight_kg: positiveNumber("Informe um peso válido"),
  height_cm: positiveNumber("Informe uma altura válida"),
  weight_category: z.string().min(1, "Informe a categoria de peso"),
  experience_months: nonNegativeInt("Informe o tempo de experiência"),
  dominant_hand: z.string().min(1, "Informe a mão dominante"),
  injury_history: z.string().optional(),
  main_goal: z.string().min(1, "Informe o objetivo principal"),
});

type FormInput = z.input<typeof schema>;
type FormOutput = z.output<typeof schema>;

type Props = {
  navigation: {
    navigate: (screen: "AnamneseEstilo", params: { formulario: FormOutput }) => void;
  };
};

export default function AnamneseFormularioScreen({ navigation }: Props) {
  const [showDatePicker, setShowDatePicker] = useState(false);
  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<FormInput, unknown, FormOutput>({
    resolver: zodResolver(schema),
    defaultValues: { weight_category: WEIGHT_CATEGORIES[0].value },
  });

  const onSubmit = (data: FormOutput) => {
    navigation.navigate("AnamneseEstilo", { formulario: data });
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Anamnese — Dados Objetivos</Text>

      {/* Data de nascimento — seletor nativo */}
      <Text style={styles.label}>Data de nascimento</Text>
      <Controller
        control={control}
        name="birth_date"
        render={({ field: { onChange, value } }) => (
          <>
            <Pressable
              testID="anamnese-birth-date-trigger"
              style={styles.input}
              onPress={() => setShowDatePicker(true)}
            >
              <Text style={value ? styles.dateValue : styles.datePlaceholder}>
                {value ? formatDate(value) : "Selecionar data"}
              </Text>
            </Pressable>
            {showDatePicker && (
              <DateTimePicker
                testID="anamnese-birth-date-picker"
                value={value ? new Date(`${value}T00:00:00`) : new Date(2000, 0, 1)}
                mode="date"
                display={Platform.OS === "ios" ? "spinner" : "default"}
                maximumDate={new Date()}
                onChange={(_event, selectedDate) => {
                  setShowDatePicker(false);
                  if (selectedDate) {
                    const iso = selectedDate.toISOString().slice(0, 10);
                    onChange(iso);
                  }
                }}
              />
            )}
          </>
        )}
      />
      {errors.birth_date && <Text style={styles.error}>{errors.birth_date.message}</Text>}

      {/* Sexo — dois botões */}
      <Text style={styles.label}>Sexo</Text>
      <Controller
        control={control}
        name="sex"
        render={({ field: { onChange, value } }) => (
          <View style={styles.toggleRow}>
            {[
              { label: "Masculino", val: "masculino", testID: "sex-masculino" },
              { label: "Feminino", val: "feminino", testID: "sex-feminino" },
            ].map(({ label, val, testID }) => {
              const selected = value === val;
              return (
                <Pressable
                  key={val}
                  testID={testID}
                  onPress={() => onChange(val)}
                  style={({ pressed }) => [
                    styles.toggleBtn,
                    selected && styles.toggleBtnSelected,
                    pressed && !selected && styles.toggleBtnPressed,
                  ]}
                >
                  <Text style={[styles.toggleText, selected && styles.toggleTextSelected]}>
                    {label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        )}
      />
      {errors.sex && <Text style={styles.error}>{errors.sex.message}</Text>}

      {/* Peso */}
      <Text style={styles.label}>Peso (kg)</Text>
      <Controller
        control={control}
        name="weight_kg"
        render={({ field: { onChange, value } }) => (
          <TextInput
            testID="anamnese-weight"
            style={styles.input}
            placeholder="Ex: 70.5"
            value={value?.toString() ?? ""}
            onChangeText={onChange}
            keyboardType="numeric"
          />
        )}
      />
      {errors.weight_kg && <Text style={styles.error}>{errors.weight_kg.message}</Text>}

      {/* Altura */}
      <Text style={styles.label}>Altura (cm)</Text>
      <Controller
        control={control}
        name="height_cm"
        render={({ field: { onChange, value } }) => (
          <TextInput
            testID="anamnese-height"
            style={styles.input}
            placeholder="Ex: 175"
            value={value?.toString() ?? ""}
            onChangeText={onChange}
            keyboardType="numeric"
          />
        )}
      />
      {errors.height_cm && <Text style={styles.error}>{errors.height_cm.message}</Text>}

      {/* Categoria de peso — Dropdown */}
      <Text style={styles.label}>Categoria de peso</Text>
      <Controller
        control={control}
        name="weight_category"
        render={({ field: { onChange, value } }) => (
          <View style={styles.pickerWrapper}>
            <Picker
              testID="weight-category-picker"
              selectedValue={value || WEIGHT_CATEGORIES[0].value}
              onValueChange={onChange}
            >
              {WEIGHT_CATEGORIES.map((cat) => (
                <Picker.Item key={cat.value} label={cat.label} value={cat.value} />
              ))}
            </Picker>
          </View>
        )}
      />
      {errors.weight_category && (
        <Text style={styles.error}>{errors.weight_category.message}</Text>
      )}

      {/* Tempo de experiência */}
      <Text style={styles.label}>Tempo de experiência (meses)</Text>
      <Controller
        control={control}
        name="experience_months"
        render={({ field: { onChange, value } }) => (
          <TextInput
            testID="anamnese-experience"
            style={styles.input}
            placeholder="Ex: 18"
            value={value?.toString() ?? ""}
            onChangeText={onChange}
            keyboardType="numeric"
          />
        )}
      />
      {errors.experience_months && (
        <Text style={styles.error}>{errors.experience_months.message}</Text>
      )}

      {/* Mão dominante — Checkbox radio */}
      <Text style={styles.label}>Mão dominante</Text>
      <Controller
        control={control}
        name="dominant_hand"
        render={({ field: { onChange, value } }) => (
          <View style={styles.toggleRow}>
            {[
              { label: "Direita", val: "direita", testID: "hand-direita" },
              { label: "Esquerda", val: "esquerda", testID: "hand-esquerda" },
            ].map(({ label, val, testID }) => {
              const selected = value === val;
              return (
                <Pressable
                  key={val}
                  testID={testID}
                  onPress={() => onChange(val)}
                  style={({ pressed }) => [
                    styles.checkboxBtn,
                    selected && styles.checkboxBtnSelected,
                    pressed && !selected && styles.checkboxBtnPressed,
                  ]}
                >
                  <View style={[styles.checkbox, selected && styles.checkboxChecked]}>
                    {selected && <Text style={styles.checkmark}>✓</Text>}
                  </View>
                  <Text style={[styles.checkboxLabel, selected && styles.checkboxLabelSelected]}>
                    {label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        )}
      />
      {errors.dominant_hand && <Text style={styles.error}>{errors.dominant_hand.message}</Text>}

      {/* Histórico de lesões */}
      <Text style={styles.label}>Histórico de lesões (opcional)</Text>
      <Controller
        control={control}
        name="injury_history"
        render={({ field: { onChange, value } }) => (
          <TextInput
            testID="anamnese-injury-history"
            style={[styles.input, styles.inputMultiline]}
            placeholder="Descreva lesões relevantes ou deixe em branco"
            value={value}
            onChangeText={onChange}
            multiline
          />
        )}
      />

      {/* Objetivo principal */}
      <Text style={styles.label}>Objetivo principal</Text>
      <Controller
        control={control}
        name="main_goal"
        render={({ field: { onChange, value } }) => (
          <TextInput
            testID="anamnese-main-goal"
            style={styles.input}
            placeholder="Ex: competir, condicionamento, defesa pessoal"
            value={value}
            onChangeText={onChange}
          />
        )}
      />
      {errors.main_goal && <Text style={styles.error}>{errors.main_goal.message}</Text>}

      <View style={styles.submitBtn}>
        <Button testID="anamnese-formulario-submit" title="Continuar →" onPress={handleSubmit(onSubmit)} />
      </View>
    </ScrollView>
  );
}

const PRIMARY = "#C62828";
const PRIMARY_DARK = "#8E0000";

const styles = StyleSheet.create({
  container: { padding: 20, paddingBottom: 40, backgroundColor: "#fff" },
  title: { fontSize: 20, fontWeight: "700", marginBottom: 20, color: "#1a1a1a" },
  label: { fontSize: 14, fontWeight: "600", color: "#444", marginTop: 16, marginBottom: 6 },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    padding: 12,
    fontSize: 15,
    backgroundColor: "#fafafa",
  },
  inputMultiline: { minHeight: 80, textAlignVertical: "top" },
  dateValue: { fontSize: 15, color: "#1a1a1a" },
  datePlaceholder: { fontSize: 15, color: "#999" },
  error: { color: "#C62828", fontSize: 12, marginTop: 4 },
  pickerWrapper: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    backgroundColor: "#fafafa",
    overflow: "hidden",
  },
  toggleRow: { flexDirection: "row", gap: 10 },
  toggleBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    borderWidth: 1.5,
    borderColor: "#ccc",
    backgroundColor: "#f5f5f5",
    alignItems: "center",
  },
  toggleBtnSelected: { backgroundColor: PRIMARY, borderColor: PRIMARY },
  toggleBtnPressed: { backgroundColor: "#e0e0e0" },
  toggleText: { fontWeight: "600", color: "#555" },
  toggleTextSelected: { color: "#fff" },
  checkboxBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 8,
    borderWidth: 1.5,
    borderColor: "#ccc",
    backgroundColor: "#f5f5f5",
  },
  checkboxBtnSelected: { backgroundColor: PRIMARY, borderColor: PRIMARY },
  checkboxBtnPressed: { backgroundColor: "#e0e0e0" },
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 4,
    borderWidth: 2,
    borderColor: "#aaa",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#fff",
  },
  checkboxChecked: { backgroundColor: "#fff", borderColor: PRIMARY_DARK },
  checkmark: { fontSize: 12, color: PRIMARY_DARK, fontWeight: "700" },
  checkboxLabel: { fontWeight: "600", color: "#555" },
  checkboxLabelSelected: { color: "#fff" },
  submitBtn: { marginTop: 28 },
});

