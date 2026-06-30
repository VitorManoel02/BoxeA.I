import React, { useState } from "react";
import { Button, Text, View } from "react-native";

import { createAnamnese } from "../api/client";
import { getAccessToken } from "../api/session";
import type { RootStackParamList } from "../navigation/types";

const PREFERRED_DISTANCE_OPTIONS = ["curta", "media", "longa"] as const;
const PRESSURE_BEHAVIOR_OPTIONS = ["avanca", "recua", "contra-ataca"] as const;
const PREDOMINANT_TRAIT_OPTIONS = ["volume", "potencia", "movimentacao", "defesa"] as const;

type Props = {
  navigation: { navigate: (screen: "Home") => void };
  route: { params: { formulario: RootStackParamList["AnamneseEstilo"]["formulario"] } };
};

export default function AnamneseEstiloScreen({ navigation, route }: Props) {
  const { formulario } = route.params;
  const [preferredDistance, setPreferredDistance] = useState<string | null>(null);
  const [pressureBehavior, setPressureBehavior] = useState<string | null>(null);
  const [predominantTrait, setPredominantTrait] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async () => {
    if (!preferredDistance || !pressureBehavior || !predominantTrait) {
      setError("Responda todas as perguntas de estilo de luta");
      return;
    }
    setError(null);

    const token = getAccessToken();
    try {
      await createAnamnese(token ?? "", {
        ...formulario,
        preferred_distance: preferredDistance,
        pressure_behavior: pressureBehavior,
        predominant_trait: predominantTrait,
      });
      navigation.navigate("Home");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro inesperado");
    }
  };

  return (
    <View>
      <Text>Anamnese — Estilo de Luta</Text>

      <Text>Distância preferida</Text>
      {PREFERRED_DISTANCE_OPTIONS.map((option) => (
        <Button
          key={option}
          testID={`estilo-preferred_distance-${option}`}
          title={option}
          onPress={() => setPreferredDistance(option)}
        />
      ))}

      <Text>Comportamento sob pressão</Text>
      {PRESSURE_BEHAVIOR_OPTIONS.map((option) => (
        <Button
          key={option}
          testID={`estilo-pressure_behavior-${option}`}
          title={option}
          onPress={() => setPressureBehavior(option)}
        />
      ))}

      <Text>Característica predominante</Text>
      {PREDOMINANT_TRAIT_OPTIONS.map((option) => (
        <Button
          key={option}
          testID={`estilo-predominant_trait-${option}`}
          title={option}
          onPress={() => setPredominantTrait(option)}
        />
      ))}

      {error && <Text>{error}</Text>}

      <Button testID="anamnese-estilo-submit" title="Concluir" onPress={handleSubmit} />
    </View>
  );
}
