import React, { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";

import { getMyAnamnese, login, register } from "../api/client";
import { setAccessToken } from "../api/session";
import type { RootStackParamList } from "../navigation/types";

const PRIMARY = "#ff3b30";
const BG = "#0b0b0d";
const PANEL = "#17171a";

type Mode = "login" | "signup";

type Props = {
  navigation: { navigate: (screen: keyof RootStackParamList) => void };
};

export default function AuthScreen({ navigation }: Props) {
  const [mode, setMode] = useState<Mode>("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [touched, setTouched] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const isLogin = mode === "login";

  const switchMode = () => {
    setMode(isLogin ? "signup" : "login");
    setTouched(false);
    setApiError(null);
  };

  const mismatch = touched && confirm.length > 0 && confirm !== password;
  const tooShort = touched && password.length > 0 && password.length < 8;
  let errorText = "";
  if (tooShort) errorText = "A senha precisa ter pelo menos 8 caracteres.";
  else if (mismatch) errorText = "As senhas não coincidem.";

  const canSubmitLogin = !!email && !!password;
  const canSubmitSignup = !!name && !!email && password.length >= 8 && confirm === password;
  const canSubmit = isLogin ? canSubmitLogin : canSubmitSignup;

  const handleLogin = async () => {
    setApiError(null);
    setLoading(true);
    try {
      const { access_token } = await login({ email, password });
      setAccessToken(access_token);
      const hasAnamnese = await getMyAnamnese(access_token)
        .then(() => true)
        .catch(() => false);
      navigation.navigate(hasAnamnese ? "Home" : "Onboarding");
    } catch (error) {
      setApiError(error instanceof Error ? error.message : "Erro inesperado");
    } finally {
      setLoading(false);
    }
  };

  const handleSignup = async () => {
    setApiError(null);
    setLoading(true);
    try {
      await register({ name, email, password });
      const { access_token } = await login({ email, password });
      setAccessToken(access_token);
      navigation.navigate("Onboarding");
    } catch (error) {
      setApiError(error instanceof Error ? error.message : "Erro inesperado");
    } finally {
      setLoading(false);
    }
  };

  const submit = () => {
    if (!canSubmit) {
      setTouched(true);
      return;
    }
    if (isLogin) handleLogin();
    else handleSignup();
  };

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.container}>
      <View style={styles.hero}>
        <View style={styles.logo}>
          <Text style={styles.logoText}>B</Text>
        </View>
        <Text style={styles.brand}>BoxeAI</Text>
      </View>

      <View style={styles.tabs}>
        <Pressable
          testID="auth-tab-login"
          onPress={() => setMode("login")}
          style={[styles.tab, isLogin && styles.tabActive]}
        >
          <Text style={[styles.tabText, isLogin && styles.tabTextActive]}>Entrar</Text>
        </Pressable>
        <Pressable
          testID="auth-tab-signup"
          onPress={() => setMode("signup")}
          style={[styles.tab, !isLogin && styles.tabActive]}
        >
          <Text style={[styles.tabText, !isLogin && styles.tabTextActive]}>Criar conta</Text>
        </Pressable>
      </View>

      {isLogin ? (
        <View style={styles.form}>
          <Field label="Gmail">
            <TextInput
              testID="login-email"
              placeholder="seuemail@gmail.com"
              placeholderTextColor="#666"
              value={email}
              onChangeText={setEmail}
              autoCapitalize="none"
              style={styles.input}
            />
          </Field>
          <Field label="Senha">
            <TextInput
              testID="login-senha"
              placeholder="••••••••"
              placeholderTextColor="#666"
              value={password}
              onChangeText={setPassword}
              secureTextEntry
              style={styles.input}
            />
          </Field>
        </View>
      ) : (
        <View style={styles.form}>
          <Field label="Nome">
            <TextInput
              testID="cadastro-nome"
              placeholder="Seu nome completo"
              placeholderTextColor="#666"
              value={name}
              onChangeText={setName}
              style={styles.input}
            />
          </Field>
          <Field label="Gmail">
            <TextInput
              testID="cadastro-email"
              placeholder="seuemail@gmail.com"
              placeholderTextColor="#666"
              value={email}
              onChangeText={setEmail}
              autoCapitalize="none"
              style={styles.input}
            />
          </Field>
          <Field label="Senha">
            <TextInput
              testID="cadastro-senha"
              placeholder="Mínimo 8 caracteres"
              placeholderTextColor="#666"
              value={password}
              onChangeText={(v) => {
                setPassword(v);
                setTouched(true);
              }}
              secureTextEntry
              style={styles.input}
            />
          </Field>
          <Field label="Confirmar senha">
            <TextInput
              testID="cadastro-confirmar-senha"
              placeholder="Repita a senha"
              placeholderTextColor="#666"
              value={confirm}
              onChangeText={(v) => {
                setConfirm(v);
                setTouched(true);
              }}
              secureTextEntry
              style={[styles.input, mismatch && styles.inputError]}
            />
          </Field>
          {!!errorText && <Text style={styles.errorText}>{errorText}</Text>}
        </View>
      )}

      {!!apiError && <Text style={styles.errorText}>{apiError}</Text>}

      <Pressable
        testID={isLogin ? "login-submit" : "cadastro-submit"}
        onPress={submit}
        disabled={loading}
        style={[styles.submitBtn, !canSubmit && styles.submitBtnDisabled]}
      >
        <Text style={styles.submitText}>{isLogin ? "Entrar" : "Criar conta"}</Text>
      </Pressable>

      <View style={styles.switchRow}>
        <Text style={styles.switchPrompt}>{isLogin ? "Não tem conta? " : "Já tem conta? "}</Text>
        <Pressable testID="auth-switch-mode" onPress={switchMode}>
          <Text style={styles.switchAction}>{isLogin ? "Cadastre-se" : "Entrar"}</Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}

function Field({ label: fieldLabel, children }: { label: string; children: React.ReactNode }) {
  return (
    <View style={styles.field}>
      <Text style={styles.fieldLabel}>{fieldLabel}</Text>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: BG },
  container: { flexGrow: 1, padding: 28, paddingTop: 60, paddingBottom: 40 },
  hero: { alignItems: "center", gap: 10, marginBottom: 28 },
  logo: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: "rgba(255,59,48,0.16)",
    borderWidth: 2,
    borderColor: PRIMARY,
    alignItems: "center",
    justifyContent: "center",
  },
  logoText: { fontSize: 20, fontWeight: "800", color: PRIMARY },
  brand: { fontSize: 15, fontWeight: "600", letterSpacing: 3, color: "#fff", textTransform: "uppercase" },

  tabs: { flexDirection: "row", backgroundColor: PANEL, borderRadius: 14, padding: 4, gap: 4 },
  tab: { flex: 1, alignItems: "center", paddingVertical: 12, borderRadius: 11 },
  tabActive: { backgroundColor: "rgba(255,59,48,0.16)" },
  tabText: { fontSize: 12.5, fontWeight: "700", letterSpacing: 1, color: "rgba(255,255,255,0.5)", textTransform: "uppercase" },
  tabTextActive: { color: PRIMARY },

  form: { gap: 14, marginTop: 24 },
  field: { gap: 6 },
  fieldLabel: { fontSize: 11, letterSpacing: 1, color: "rgba(255,255,255,0.5)", textTransform: "uppercase" },
  input: {
    backgroundColor: PANEL,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.12)",
    borderRadius: 14,
    padding: 15,
    color: "#fff",
    fontSize: 15,
  },
  inputError: { borderColor: PRIMARY },

  errorText: { fontSize: 12, color: PRIMARY },

  submitBtn: {
    height: 52,
    borderRadius: 18,
    borderWidth: 1.5,
    borderColor: PRIMARY,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 18,
  },
  submitBtnDisabled: { opacity: 0.4 },
  submitText: { fontSize: 14, fontWeight: "700", letterSpacing: 1.5, color: PRIMARY, textTransform: "uppercase" },

  switchRow: { flexDirection: "row", justifyContent: "center", marginTop: 16 },
  switchPrompt: { fontSize: 12, color: "rgba(255,255,255,0.5)" },
  switchAction: { fontSize: 12, color: PRIMARY, fontWeight: "600" },
});
