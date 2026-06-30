import { CameraView, useCameraPermissions, useMicrophonePermissions } from "expo-camera";
import React, { useRef, useState } from "react";
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from "react-native";

import { uploadAnalise } from "../api/client";
import { getAccessToken } from "../api/session";
import type { RootStackParamList } from "../navigation/types";

const MAX_DURATION_SECONDS = 10;

type Status = "idle" | "recording" | "recorded" | "uploading";

type Props = {
  navigation: {
    navigate: (
      screen: "ResultadoAnalise",
      params: RootStackParamList["ResultadoAnalise"]
    ) => void;
  };
};

export default function GravarAnaliseScreen({ navigation }: Props) {
  const cameraRef = useRef<CameraView>(null);
  const [cameraPermission, requestCameraPermission] = useCameraPermissions();
  const [micPermission, requestMicPermission] = useMicrophonePermissions();
  const [status, setStatus] = useState<Status>("idle");
  const [videoUri, setVideoUri] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const permissionsGranted = cameraPermission?.granted && micPermission?.granted;

  const handleRequestPermissions = async () => {
    await requestCameraPermission();
    await requestMicPermission();
  };

  const handleStartRecording = () => {
    if (!cameraRef.current) return;
    setError(null);
    setStatus("recording");
    // recordAsync só resolve quando stopRecording() é chamado (ou maxDuration
    // é atingido) — não pode ser `await`ado direto no handler do press, ou o
    // toque que dispara a gravação ficaria bloqueado até a gravação parar.
    cameraRef.current
      .recordAsync({ maxDuration: MAX_DURATION_SECONDS })
      .then((result) => {
        if (result?.uri) {
          setVideoUri(result.uri);
          setStatus("recorded");
        } else {
          setStatus("idle");
        }
      })
      .catch((err) => {
        setError(err instanceof Error ? err.message : "Erro ao gravar");
        setStatus("idle");
      });
  };

  const handleStopRecording = () => {
    cameraRef.current?.stopRecording();
  };

  const handleRegravar = () => {
    setVideoUri(null);
    setError(null);
    setStatus("idle");
  };

  const handleEnviar = async () => {
    if (!videoUri) return;
    setStatus("uploading");
    setError(null);
    try {
      const analise = await uploadAnalise(getAccessToken() ?? "", videoUri);
      navigation.navigate("ResultadoAnalise", { analise });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro inesperado");
      setStatus("recorded");
    }
  };

  if (!permissionsGranted) {
    return (
      <View style={styles.center}>
        <Text style={styles.permissionText}>
          Precisamos da câmera e do microfone para gravar sua análise.
        </Text>
        <Pressable
          testID="solicitar-permissoes"
          style={styles.primaryBtn}
          onPress={handleRequestPermissions}
        >
          <Text style={styles.primaryBtnText}>Permitir acesso</Text>
        </Pressable>
      </View>
    );
  }

  if (status === "uploading") {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={PRIMARY} />
        <Text style={styles.loadingText}>Analisando sua técnica...</Text>
      </View>
    );
  }

  if (status === "recorded" && videoUri) {
    return (
      <View style={styles.center}>
        <Text style={styles.previewText}>Vídeo gravado! Pronto para enviar.</Text>
        {error && <Text style={styles.error}>{error}</Text>}
        <Pressable testID="enviar-analise" style={styles.primaryBtn} onPress={handleEnviar}>
          <Text style={styles.primaryBtnText}>Enviar para análise</Text>
        </Pressable>
        <Pressable testID="regravar" style={styles.secondaryBtn} onPress={handleRegravar}>
          <Text style={styles.secondaryBtnText}>Regravar</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <CameraView ref={cameraRef} style={styles.camera} facing="back" mode="video" />
      {error && <Text style={styles.error}>{error}</Text>}
      {status === "recording" ? (
        <Pressable
          testID="parar-gravacao"
          style={styles.recordBtnActive}
          onPress={handleStopRecording}
        >
          <Text style={styles.recordBtnText}>Parar gravação</Text>
        </Pressable>
      ) : (
        <Pressable testID="iniciar-gravacao" style={styles.recordBtn} onPress={handleStartRecording}>
          <Text style={styles.recordBtnText}>Gravar (máx. {MAX_DURATION_SECONDS}s)</Text>
        </Pressable>
      )}
    </View>
  );
}

const PRIMARY = "#C62828";

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#000" },
  camera: { flex: 1 },
  center: { flex: 1, justifyContent: "center", alignItems: "center", gap: 16, padding: 24 },
  permissionText: { textAlign: "center", fontSize: 15, color: "#444" },
  previewText: { fontSize: 16, fontWeight: "600", color: "#1a1a1a" },
  loadingText: { color: "#666", fontSize: 15, marginTop: 8 },
  error: { color: PRIMARY, fontSize: 13, textAlign: "center" },
  primaryBtn: {
    backgroundColor: PRIMARY,
    borderRadius: 10,
    paddingVertical: 14,
    paddingHorizontal: 24,
    alignItems: "center",
  },
  primaryBtnText: { color: "#fff", fontWeight: "700", fontSize: 15 },
  secondaryBtn: {
    paddingVertical: 12,
    paddingHorizontal: 24,
    alignItems: "center",
  },
  secondaryBtnText: { color: PRIMARY, fontWeight: "600", fontSize: 14 },
  recordBtn: {
    position: "absolute",
    bottom: 32,
    alignSelf: "center",
    backgroundColor: PRIMARY,
    borderRadius: 30,
    paddingVertical: 14,
    paddingHorizontal: 28,
  },
  recordBtnActive: {
    position: "absolute",
    bottom: 32,
    alignSelf: "center",
    backgroundColor: "#555",
    borderRadius: 30,
    paddingVertical: 14,
    paddingHorizontal: 28,
  },
  recordBtnText: { color: "#fff", fontWeight: "700", fontSize: 15 },
});
