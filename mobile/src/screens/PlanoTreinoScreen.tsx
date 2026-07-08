import React, { useEffect, useState } from "react";
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";

import { gerarPlanoTreino, getMeuPlanoTreino } from "../api/client";
import { getAccessToken } from "../api/session";
import { experienceLabel, label } from "../constants/boxe";
import type { PlanoTreinoOut } from "../api/types";

const PRIMARY = "#ff3b30";
const BG = "#0b0b0d";
const PANEL = "#17171a";

export default function PlanoTreinoScreen() {
  const [plano, setPlano] = useState<PlanoTreinoOut | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);

  useEffect(() => {
    getMeuPlanoTreino(getAccessToken() ?? "")
      .then((data) => {
        setPlano(data);
        setLoading(false);
      })
      .catch((e: Error) => {
        if (e.message.toLowerCase().includes("não encontrado")) {
          setNotFound(true);
        } else {
          setError(e.message);
        }
        setLoading(false);
      });
  }, []);

  const gerar = async () => {
    setError(null);
    setGenerating(true);
    try {
      const data = await gerarPlanoTreino(getAccessToken() ?? "");
      setPlano(data);
      setNotFound(false);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Erro inesperado");
    } finally {
      setGenerating(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={PRIMARY} />
        <Text style={styles.loadingText}>Carregando seu plano...</Text>
      </View>
    );
  }

  if (error && !plano) {
    return (
      <View style={styles.center}>
        <Text style={styles.errorText}>{error}</Text>
      </View>
    );
  }

  if (notFound || !plano) {
    return (
      <View style={styles.center}>
        <Text style={styles.emptyTitle}>Você ainda não tem um plano de treino</Text>
        <Text style={styles.emptySubtitle}>
          Gere um plano personalizado com base no seu perfil e na sua última análise de técnica.
        </Text>
        {!!error && <Text style={styles.errorText}>{error}</Text>}
        <Pressable
          testID="gerar-plano"
          onPress={gerar}
          disabled={generating}
          style={({ pressed }) => [styles.ctaBtn, pressed && styles.ctaBtnPressed]}
        >
          <Text style={styles.ctaBtnText}>{generating ? "Gerando..." : "Gerar meu plano"}</Text>
        </Pressable>
      </View>
    );
  }

  const { plano: data } = plano;

  return (
    <View style={styles.screen}>
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Seu plano — {data.dias_por_semana}x por semana</Text>
          <Text style={styles.headerSub}>
            {experienceLabel(data.nivel_experiencia)} · {label(data.objetivo)}
          </Text>
        </View>

        {!!data.aviso_lesao && (
          <View testID="aviso-lesao" style={styles.warningCard}>
            <Text style={styles.warningText}>{data.aviso_lesao}</Text>
          </View>
        )}

        {data.pontos_de_atencao.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Pontos de atenção da sua última análise</Text>
            {data.pontos_de_atencao.map((ponto, i) => (
              <View key={i} style={styles.pontoCard}>
                <Text style={styles.pontoText}>{ponto}</Text>
              </View>
            ))}
          </View>
        )}

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Sessões da semana</Text>
          {data.sessoes.map((sessao) => (
            <View key={sessao.dia} style={styles.sessaoCard}>
              <Text style={styles.sessaoTitulo}>{sessao.titulo}</Text>
              <Text style={styles.sessaoDuracao}>{sessao.duracao_min} min</Text>
              {sessao.exercicios.map((ex, i) => (
                <ExercicioRow key={i} texto={ex} />
              ))}
              {sessao.exercicios_complementares.length > 0 && (
                <View style={styles.complementarBlock}>
                  <Text style={styles.complementarTitulo}>
                    Foco extra (baseado na sua análise)
                  </Text>
                  {sessao.exercicios_complementares.map((ex, i) => (
                    <ExercicioRow key={i} texto={ex} />
                  ))}
                </View>
              )}
            </View>
          ))}
        </View>

        {!!error && <Text style={styles.errorText}>{error}</Text>}
      </ScrollView>

      <View style={styles.footer}>
        <Pressable
          testID="atualizar-plano"
          onPress={gerar}
          disabled={generating}
          style={({ pressed }) => [styles.ctaBtn, pressed && styles.ctaBtnPressed]}
        >
          <Text style={styles.ctaBtnText}>{generating ? "Atualizando..." : "Atualizar plano"}</Text>
        </Pressable>
      </View>
    </View>
  );
}

function ExercicioRow({ texto }: { texto: string }) {
  return (
    <View style={styles.exercicioRow}>
      <View style={styles.exercicioDot} />
      <Text style={styles.exercicio}>{texto}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: BG },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    gap: 12,
    padding: 24,
    backgroundColor: BG,
  },
  loadingText: { color: "rgba(255,255,255,0.6)", fontSize: 15, marginTop: 8 },
  errorText: { color: PRIMARY, fontSize: 14, textAlign: "center" },

  emptyTitle: { color: "#fff", fontSize: 17, fontWeight: "700", textAlign: "center" },
  emptySubtitle: {
    color: "rgba(255,255,255,0.55)",
    fontSize: 13,
    textAlign: "center",
    lineHeight: 18,
  },

  container: { padding: 24, paddingBottom: 20 },
  header: { alignItems: "center", gap: 4, marginBottom: 20 },
  headerTitle: { fontSize: 18, fontWeight: "700", color: "#fff", textAlign: "center" },
  headerSub: { fontSize: 13, color: "rgba(255,255,255,0.55)" },

  warningCard: {
    borderWidth: 1.5,
    borderColor: PRIMARY,
    borderRadius: 14,
    padding: 14,
    marginBottom: 20,
  },
  warningText: { color: PRIMARY, fontSize: 13, lineHeight: 18 },

  section: { marginBottom: 20 },
  sectionTitle: {
    fontSize: 11,
    letterSpacing: 1.5,
    color: PRIMARY,
    textTransform: "uppercase",
    fontWeight: "700",
    marginBottom: 10,
  },

  pontoCard: {
    backgroundColor: PANEL,
    borderRadius: 12,
    padding: 12,
    marginBottom: 8,
  },
  pontoText: { color: "#fff", fontSize: 13, lineHeight: 18 },

  sessaoCard: { backgroundColor: PANEL, borderRadius: 16, padding: 16, marginBottom: 12 },
  sessaoTitulo: { color: "#fff", fontSize: 15, fontWeight: "700" },
  sessaoDuracao: { color: "rgba(255,255,255,0.5)", fontSize: 12, marginBottom: 8 },
  exercicioRow: { flexDirection: "row", alignItems: "flex-start", gap: 8, marginTop: 4 },
  exercicioDot: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
    backgroundColor: PRIMARY,
    marginTop: 7,
    flexShrink: 0,
  },
  exercicio: { flex: 1, color: "rgba(255,255,255,0.75)", fontSize: 13, lineHeight: 20 },

  complementarBlock: {
    marginTop: 10,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: "rgba(255,255,255,0.08)",
  },
  complementarTitulo: {
    color: PRIMARY,
    fontSize: 11,
    fontWeight: "700",
    textTransform: "uppercase",
    marginBottom: 4,
  },

  footer: { padding: 24, paddingTop: 12 },
  ctaBtn: {
    height: 54,
    borderRadius: 18,
    backgroundColor: PRIMARY,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 20,
  },
  ctaBtnPressed: { backgroundColor: "#e0102e" },
  ctaBtnText: { fontSize: 14, fontWeight: "800", letterSpacing: 1.5, color: BG, textTransform: "uppercase" },
});
