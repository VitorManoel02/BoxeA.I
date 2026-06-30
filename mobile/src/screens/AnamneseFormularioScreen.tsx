import { zodResolver } from "@hookform/resolvers/zod";
import React from "react";
import { Controller, useForm } from "react-hook-form";
import { Button, Text, TextInput, View } from "react-native";
import { z } from "zod";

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
  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<FormInput, unknown, FormOutput>({ resolver: zodResolver(schema) });

  const onSubmit = (data: FormOutput) => {
    navigation.navigate("AnamneseEstilo", { formulario: data });
  };

  return (
    <View>
      <Text>Anamnese — Dados Objetivos</Text>

      <Controller
        control={control}
        name="birth_date"
        render={({ field: { onChange, value } }) => (
          <TextInput
            testID="anamnese-birth-date"
            placeholder="Data de nascimento (AAAA-MM-DD)"
            value={value}
            onChangeText={onChange}
          />
        )}
      />
      {errors.birth_date && <Text>{errors.birth_date.message}</Text>}

      <Controller
        control={control}
        name="sex"
        render={({ field: { onChange, value } }) => (
          <TextInput
            testID="anamnese-sex"
            placeholder="Sexo"
            value={value}
            onChangeText={onChange}
          />
        )}
      />
      {errors.sex && <Text>{errors.sex.message}</Text>}

      <Controller
        control={control}
        name="weight_kg"
        render={({ field: { onChange, value } }) => (
          <TextInput
            testID="anamnese-weight"
            placeholder="Peso (kg)"
            value={value?.toString() ?? ""}
            onChangeText={onChange}
            keyboardType="numeric"
          />
        )}
      />
      {errors.weight_kg && <Text>{errors.weight_kg.message}</Text>}

      <Controller
        control={control}
        name="height_cm"
        render={({ field: { onChange, value } }) => (
          <TextInput
            testID="anamnese-height"
            placeholder="Altura (cm)"
            value={value?.toString() ?? ""}
            onChangeText={onChange}
            keyboardType="numeric"
          />
        )}
      />
      {errors.height_cm && <Text>{errors.height_cm.message}</Text>}

      <Controller
        control={control}
        name="weight_category"
        render={({ field: { onChange, value } }) => (
          <TextInput
            testID="anamnese-weight-category"
            placeholder="Categoria de peso"
            value={value}
            onChangeText={onChange}
          />
        )}
      />
      {errors.weight_category && <Text>{errors.weight_category.message}</Text>}

      <Controller
        control={control}
        name="experience_months"
        render={({ field: { onChange, value } }) => (
          <TextInput
            testID="anamnese-experience"
            placeholder="Tempo de experiência (meses)"
            value={value?.toString() ?? ""}
            onChangeText={onChange}
            keyboardType="numeric"
          />
        )}
      />
      {errors.experience_months && <Text>{errors.experience_months.message}</Text>}

      <Controller
        control={control}
        name="dominant_hand"
        render={({ field: { onChange, value } }) => (
          <TextInput
            testID="anamnese-dominant-hand"
            placeholder="Mão dominante"
            value={value}
            onChangeText={onChange}
          />
        )}
      />
      {errors.dominant_hand && <Text>{errors.dominant_hand.message}</Text>}

      <Controller
        control={control}
        name="injury_history"
        render={({ field: { onChange, value } }) => (
          <TextInput
            testID="anamnese-injury-history"
            placeholder="Histórico de lesões (opcional)"
            value={value}
            onChangeText={onChange}
          />
        )}
      />

      <Controller
        control={control}
        name="main_goal"
        render={({ field: { onChange, value } }) => (
          <TextInput
            testID="anamnese-main-goal"
            placeholder="Objetivo principal"
            value={value}
            onChangeText={onChange}
          />
        )}
      />
      {errors.main_goal && <Text>{errors.main_goal.message}</Text>}

      <Button
        testID="anamnese-formulario-submit"
        title="Continuar"
        onPress={handleSubmit(onSubmit)}
      />
    </View>
  );
}
