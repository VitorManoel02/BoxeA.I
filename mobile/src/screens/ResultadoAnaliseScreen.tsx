import React from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";

import type { RootStackParamList } from "../navigation/types";

type Props = {
  navigation: { navigate: (screen: "Home") => void };
  route: { params: RootStackParamList["ResultadoAnalise"] };
};

export default function ResultadoAnaliseScreen({ navigation, route }: Props) {
  const { analise } = route.params;

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerIcon}>🥊</Text>
        <Text style={styles.headerTitle}>Resultado da Análise</Text>
        <Text style={styles.headerSub}>Com base nos movimentos gravados</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Feedback técnico</Text>
        {analise.feedback.map((item, index) => (
          <View key={index} style={styles.feedbackCard}>
            <View style={styles.feedbackDot} />
            <Text style={styles.feedbackText}>{item}</Text>
          </View>
        ))}
      </View>

      <Pressable
        testID="voltar-perfil"
        style={({ pressed }) => [styles.btn, pressed && styles.btnPressed]}
        onPress={() => navigation.navigate("Home")}
      >
        <Text style={styles.btnText}>Concluir e ver meu perfil</Text>
      </Pressable>
    </ScrollView>
  );
}

const PRIMARY = "#C62828";

const styles = StyleSheet.create({
  container: { padding: 20, paddingBottom: 40, backgroundColor: "#f5f5f5" },

  header: {
    backgroundColor: PRIMARY,
    borderRadius: 14,
    alignItems: "center",
    paddingVertical: 28,
    paddingHorizontal: 20,
    marginBottom: 24,
    gap: 6,
  },
  headerIcon: { fontSize: 40 },
  headerTitle: { fontSize: 20, fontWeight: "700", color: "#fff" },
  headerSub: { fontSize: 13, color: "rgba(255,255,255,0.8)" },

  section: { marginBottom: 24 },
  sectionTitle: {
    fontSize: 13,
    fontWeight: "700",
    color: "#888",
    textTransform: "uppercase",
    letterSpacing: 0.8,
    marginBottom: 10,
  },

  feedbackCard: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
    backgroundColor: "#fff",
    borderRadius: 10,
    padding: 14,
    marginBottom: 8,
    elevation: 1,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 3,
    shadowOffset: { width: 0, height: 1 },
  },
  feedbackDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: PRIMARY,
    marginTop: 5,
    flexShrink: 0,
  },
  feedbackText: { flex: 1, fontSize: 14, color: "#333", lineHeight: 20 },

  btn: {
    backgroundColor: PRIMARY,
    borderRadius: 10,
    paddingVertical: 16,
    alignItems: "center",
    marginTop: 8,
  },
  btnPressed: { backgroundColor: "#8E0000" },
  btnText: { color: "#fff", fontWeight: "700", fontSize: 15 },
});
