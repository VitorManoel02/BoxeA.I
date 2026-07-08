import React from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";

import { MODULOS } from "../constants/modulos";

const PRIMARY = "#ff3b30";
const BG = "#0b0b0d";
const PANEL = "#17171a";

type Props = {
  navigation?: { navigate: (screen: string) => void };
};

export default function ModulosScreen({}: Props) {
  return (
    <View style={styles.screen}>
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.title}>Módulos</Text>
        <Text style={styles.subtitle}>
          Grave um vídeo em cada módulo para receber um treino específico para o seu perfil de lutador.
        </Text>

        <View style={styles.list}>
          {MODULOS.map((modulo) => (
            <Pressable
              key={modulo.id}
              testID={`modulo-${modulo.id}`}
              disabled
              style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}
            >
              <View style={styles.badge}>
                <Text style={styles.badgeText}>{modulo.ordem}</Text>
              </View>
              <View style={styles.cardContent}>
                <Text style={styles.cardTitle}>{modulo.titulo}</Text>
                <Text style={styles.cardDescricao}>{modulo.descricao}</Text>
              </View>
              <View style={styles.lockTag}>
                <Text style={styles.lockTagText}>Em breve</Text>
              </View>
            </Pressable>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: BG },
  container: { padding: 24, paddingBottom: 40 },
  title: { fontSize: 22, fontWeight: "800", color: "#fff" },
  subtitle: { fontSize: 13, color: "rgba(255,255,255,0.55)", marginTop: 6, marginBottom: 20 },

  list: { gap: 12 },
  card: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    backgroundColor: PANEL,
    borderRadius: 16,
    padding: 16,
  },
  cardPressed: { backgroundColor: "#1d1d20" },

  badge: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 3,
    borderColor: "rgba(0,0,0,0.45)",
    borderTopColor: PRIMARY,
    alignItems: "center",
    justifyContent: "center",
  },
  badgeText: { fontSize: 14, fontWeight: "800", color: PRIMARY },

  cardContent: { flex: 1 },
  cardTitle: { fontSize: 15, fontWeight: "700", color: "#fff" },
  cardDescricao: { fontSize: 12, color: "rgba(255,255,255,0.5)", marginTop: 2 },

  lockTag: {
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 5,
    backgroundColor: "rgba(255,255,255,0.06)",
  },
  lockTagText: { fontSize: 11, fontWeight: "700", color: "rgba(255,255,255,0.45)" },
});
