import React, { useEffect, useState } from "react";
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";

import { gerarPlanoTreino, getMe, getMeuPlanoTreino, getMyAnamnese } from "../api/client";
import { getAccessToken } from "../api/session";
import { experienceLabel, WEIGHT_CATEGORY_LABEL } from "../constants/boxe";
import type { AnamneseOut, PlanoTreinoOut, UserOut } from "../api/types";

const PRIMARY = "#ff3b30";
const BG = "#0b0b0d";
const PANEL = "#17171a";

// Mockado para visualizar o layout do mini-dashboard — vira dado real quando
// tivermos histórico de treinos e progresso de módulos.
const MOCK_DASHBOARD = {
  streakDias: 4,
  treinosSemana: { feitos: 3, meta: 4 },
  modulosProgresso: 0.2,
};

type DiaStatus = "feito" | "perdido" | "futuro";

type DiaSemana = {
  letra: string;
  numero: number;
  status: DiaStatus;
  hoje?: boolean;
};

const MOCK_SEMANA: DiaSemana[] = [
  { letra: "D", numero: 5, status: "feito" },
  { letra: "S", numero: 6, status: "feito" },
  { letra: "T", numero: 7, status: "perdido" },
  { letra: "Q", numero: 8, status: "futuro", hoje: true },
  { letra: "Q", numero: 9, status: "futuro" },
  { letra: "S", numero: 10, status: "futuro" },
  { letra: "S", numero: 11, status: "futuro" },
];

type Props = {
  navigation?: {
    navigate: (screen: "GravarAnalise" | "Onboarding" | "PlanoTreino" | "Modulos") => void;
  };
};

function initialsFor(name: string) {
  return (
    name
      .trim()
      .split(/\s+/)
      .map((w) => w[0])
      .slice(0, 2)
      .join("")
      .toUpperCase() || "B"
  );
}

export default function HomeScreen({ navigation }: Props) {
  const [user, setUser] = useState<UserOut | null>(null);
  const [anamnese, setAnamnese] = useState<AnamneseOut | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [plano, setPlano] = useState<PlanoTreinoOut | null>(null);
  const [planoLoading, setPlanoLoading] = useState(true);
  const [planoNotFound, setPlanoNotFound] = useState(false);
  const [planoError, setPlanoError] = useState<string | null>(null);
  const [gerando, setGerando] = useState(false);

  useEffect(() => {
    const token = getAccessToken() ?? "";
    Promise.all([getMe(token), getMyAnamnese(token)])
      .then(([userData, anamneseData]) => {
        setUser(userData);
        setAnamnese(anamneseData);
      })
      .catch((e: Error) => setError(e.message));
  }, []);

  useEffect(() => {
    getMeuPlanoTreino(getAccessToken() ?? "")
      .then((data) => {
        setPlano(data);
        setPlanoLoading(false);
      })
      .catch((e: Error) => {
        if (e.message.toLowerCase().includes("não encontrado")) {
          setPlanoNotFound(true);
        } else {
          setPlanoError(e.message);
        }
        setPlanoLoading(false);
      });
  }, []);

  const gerarPlano = async () => {
    setPlanoError(null);
    setGerando(true);
    try {
      const data = await gerarPlanoTreino(getAccessToken() ?? "");
      setPlano(data);
      setPlanoNotFound(false);
    } catch (e) {
      setPlanoError(e instanceof Error ? e.message : "Erro inesperado");
    } finally {
      setGerando(false);
    }
  };

  if (error) {
    return (
      <View style={styles.center}>
        <Text style={styles.errorText}>{error}</Text>
      </View>
    );
  }

  if (!anamnese || !user) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={PRIMARY} />
        <Text style={styles.loadingText}>Carregando perfil...</Text>
      </View>
    );
  }

  const proximaSessao = plano?.plano.sessoes[0] ?? null;

  return (
    <View style={styles.screen}>
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.dashboard}>
          <StatTile
            testID="stat-streak-valor"
            valor={MOCK_DASHBOARD.streakDias}
            label="dias seguidos"
          />
          <StatTile
            testID="stat-treinos-valor"
            valor={`${MOCK_DASHBOARD.treinosSemana.feitos}/${MOCK_DASHBOARD.treinosSemana.meta}`}
            label="treinos essa semana"
          />
          <StatTile
            testID="stat-modulos-valor"
            valor={`${Math.round(MOCK_DASHBOARD.modulosProgresso * 100)}%`}
            label="dos módulos concluídos"
          />
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Sua semana</Text>
          <CalendarioSemana />
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Próximo treino</Text>

          {planoLoading && (
            <View style={styles.planoLoading}>
              <ActivityIndicator color={PRIMARY} />
              <Text style={styles.loadingText}>Carregando seu próximo treino...</Text>
            </View>
          )}

          {!planoLoading && planoNotFound && (
            <View style={styles.sessaoCard}>
              <Text style={styles.emptyTitle}>Você ainda não tem um plano de treino</Text>
              <Text style={styles.emptySubtitle}>
                Gere um plano personalizado com base no seu perfil e na sua última análise.
              </Text>
              {!!planoError && <Text style={styles.errorText}>{planoError}</Text>}
              <Pressable
                testID="gerar-plano-home"
                onPress={gerarPlano}
                disabled={gerando}
                style={({ pressed }) => [styles.ctaBtn, pressed && styles.ctaBtnPressed]}
              >
                <Text style={styles.ctaBtnText}>{gerando ? "Gerando..." : "Gerar meu plano"}</Text>
              </Pressable>
            </View>
          )}

          {!planoLoading && !!planoError && !plano && !planoNotFound && (
            <Text style={styles.errorText}>{planoError}</Text>
          )}

          {!planoLoading && proximaSessao && (
            <View style={styles.sessaoCard}>
              <Text style={styles.sessaoTitulo}>{proximaSessao.titulo}</Text>
              <Text style={styles.sessaoDuracao}>{proximaSessao.duracao_min} min</Text>
              <Pressable
                testID="iniciar-treino"
                onPress={() => navigation?.navigate("GravarAnalise")}
                style={({ pressed }) => [styles.ctaBtn, pressed && styles.ctaBtnPressed]}
              >
                <Text style={styles.ctaBtnText}>Começar treino</Text>
              </Pressable>
              <Pressable
                testID="ver-plano-completo"
                onPress={() => navigation?.navigate("PlanoTreino")}
                style={styles.linkBtn}
              >
                <Text style={styles.linkBtnText}>Ver plano completo</Text>
              </Pressable>
            </View>
          )}
        </View>

        <Pressable
          testID="ver-modulos"
          onPress={() => navigation?.navigate("Modulos")}
          style={({ pressed }) => [styles.modulosBanner, pressed && styles.modulosBannerPressed]}
        >
          <View style={styles.modulosBannerText}>
            <Text style={styles.modulosBannerTitle}>Ver módulos</Text>
            <Text style={styles.modulosBannerSub}>
              Grave vídeos guiados e receba um treino específico
            </Text>
          </View>
          <Text style={styles.modulosBannerArrow}>›</Text>
        </Pressable>

        <View style={styles.perfilResumo}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{initialsFor(user.name)}</Text>
          </View>
          <View style={styles.perfilInfo}>
            <Text style={styles.perfilNome}>{user.name}</Text>
            <Text style={styles.perfilDetalhe}>
              {WEIGHT_CATEGORY_LABEL[anamnese.weight_category] ?? anamnese.weight_category} ·{" "}
              {experienceLabel(anamnese.experience_level)}
            </Text>
          </View>
        </View>

        <Pressable
          testID="refazer-anamnese"
          onPress={() => navigation?.navigate("Onboarding")}
          style={({ pressed }) => [styles.redoBtn, pressed && styles.redoBtnPressed]}
        >
          <Text style={styles.redoBtnText}>Refazer anamnese</Text>
        </Pressable>
      </ScrollView>
    </View>
  );
}

function StatTile({ testID, valor, label }: { testID: string; valor: string | number; label: string }) {
  return (
    <View style={styles.statTile}>
      <Text testID={testID} style={styles.statValor}>
        {valor}
      </Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

function CalendarioSemana() {
  return (
    <View style={styles.calendarCard}>
      <View style={styles.calendarRow}>
        {MOCK_SEMANA.map((dia) => (
          <View key={dia.numero} style={styles.calendarCol}>
            <Text style={styles.calendarLetra}>{dia.letra}</Text>
            <View testID={dia.hoje ? "dia-hoje" : undefined} style={[styles.calendarHalo, dia.hoje && styles.calendarHaloHoje]}>
              <View
                testID={`dia-${dia.numero}-${dia.status}`}
                style={[
                  styles.calendarDia,
                  dia.status === "feito" && styles.calendarDiaFeito,
                  dia.status === "perdido" && styles.calendarDiaPerdido,
                ]}
              >
                <Text style={[styles.calendarDiaTexto, dia.status === "feito" && styles.calendarDiaTextoFeito]}>
                  {dia.numero}
                </Text>
              </View>
            </View>
          </View>
        ))}
      </View>
      <View style={styles.calendarLegenda}>
        <View style={styles.legendaItem}>
          <View style={[styles.legendaDot, styles.calendarDiaFeito]} />
          <Text style={styles.legendaTexto}>Treino feito</Text>
        </View>
        <View style={styles.legendaItem}>
          <View style={[styles.legendaDot, styles.calendarDiaPerdido]} />
          <Text style={styles.legendaTexto}>Sem treino</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: BG },
  center: { flex: 1, justifyContent: "center", alignItems: "center", gap: 12, padding: 24, backgroundColor: BG },
  loadingText: { color: "rgba(255,255,255,0.6)", fontSize: 15, marginTop: 8 },
  errorText: { color: PRIMARY, fontSize: 15, textAlign: "center" },
  container: { padding: 24, paddingBottom: 40 },

  dashboard: { flexDirection: "row", gap: 10, marginBottom: 24 },
  statTile: {
    flex: 1,
    backgroundColor: PANEL,
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: "center",
    gap: 4,
  },
  statValor: { fontSize: 18, fontWeight: "800", color: PRIMARY },
  statLabel: { fontSize: 10, color: "rgba(255,255,255,0.5)", textAlign: "center" },

  calendarCard: { backgroundColor: PANEL, borderRadius: 16, padding: 16 },
  calendarRow: { flexDirection: "row", justifyContent: "space-between" },
  calendarCol: { alignItems: "center", gap: 6 },
  calendarLetra: { fontSize: 11, color: "rgba(255,255,255,0.4)", fontWeight: "700" },
  calendarHalo: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: "center",
    justifyContent: "center",
  },
  calendarHaloHoje: { borderWidth: 1.5, borderColor: PRIMARY },
  calendarDia: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: "rgba(0,0,0,0.45)",
    alignItems: "center",
    justifyContent: "center",
  },
  calendarDiaFeito: { backgroundColor: PRIMARY },
  calendarDiaPerdido: { borderWidth: 1.5, borderColor: PRIMARY, backgroundColor: "rgba(0,0,0,0.45)" },
  calendarDiaTexto: { fontSize: 11, fontWeight: "700", color: "rgba(255,255,255,0.5)" },
  calendarDiaTextoFeito: { color: BG },

  calendarLegenda: { flexDirection: "row", gap: 16, marginTop: 14, justifyContent: "center" },
  legendaItem: { flexDirection: "row", alignItems: "center", gap: 6 },
  legendaDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: "rgba(0,0,0,0.45)" },
  legendaTexto: { fontSize: 11, color: "rgba(255,255,255,0.5)" },

  section: { marginBottom: 20 },
  sectionTitle: {
    fontSize: 11,
    letterSpacing: 1.5,
    color: PRIMARY,
    textTransform: "uppercase",
    fontWeight: "700",
    marginBottom: 10,
  },

  planoLoading: { alignItems: "center", gap: 8, paddingVertical: 20 },

  sessaoCard: { backgroundColor: PANEL, borderRadius: 16, padding: 16, gap: 4 },
  sessaoTitulo: { color: "#fff", fontSize: 15, fontWeight: "700" },
  sessaoDuracao: { color: "rgba(255,255,255,0.5)", fontSize: 12, marginBottom: 10 },

  emptyTitle: { color: "#fff", fontSize: 15, fontWeight: "700" },
  emptySubtitle: { color: "rgba(255,255,255,0.55)", fontSize: 12, lineHeight: 17, marginBottom: 12 },

  ctaBtn: {
    height: 48,
    borderRadius: 14,
    backgroundColor: PRIMARY,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 4,
  },
  ctaBtnPressed: { backgroundColor: "#e0102e" },
  ctaBtnText: { fontSize: 13, fontWeight: "800", letterSpacing: 1, color: BG, textTransform: "uppercase" },

  linkBtn: { alignItems: "center", paddingVertical: 10 },
  linkBtnText: { fontSize: 12, fontWeight: "700", color: PRIMARY },

  modulosBanner: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: PANEL,
    borderRadius: 16,
    padding: 16,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: "rgba(255,59,48,0.25)",
  },
  modulosBannerPressed: { backgroundColor: "#1d1d20" },
  modulosBannerText: { flex: 1, gap: 2 },
  modulosBannerTitle: { color: "#fff", fontSize: 15, fontWeight: "700" },
  modulosBannerSub: { color: "rgba(255,255,255,0.5)", fontSize: 12 },
  modulosBannerArrow: { color: PRIMARY, fontSize: 22, fontWeight: "700" },

  perfilResumo: { flexDirection: "row", alignItems: "center", gap: 12, marginBottom: 12 },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: PANEL,
    borderWidth: 2,
    borderColor: PRIMARY,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: { fontSize: 16, fontWeight: "800", color: PRIMARY },
  perfilInfo: { flex: 1 },
  perfilNome: { fontSize: 15, fontWeight: "700", color: "#fff" },
  perfilDetalhe: { fontSize: 12, color: "rgba(255,255,255,0.5)", marginTop: 2 },

  redoBtn: {
    height: 44,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: PRIMARY,
    alignItems: "center",
    justifyContent: "center",
  },
  redoBtnPressed: { backgroundColor: "rgba(255,59,48,0.12)" },
  redoBtnText: { fontSize: 12, fontWeight: "700", color: PRIMARY },
});
