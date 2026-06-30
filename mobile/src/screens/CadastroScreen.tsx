import { zodResolver } from "@hookform/resolvers/zod";
import React, { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { Button, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { z } from "zod";

import { register as registerUser } from "../api/client";
import type { RootStackParamList } from "../navigation/types";

const schema = z.object({
  name: z.string().min(1, "Informe seu nome"),
  email: z.string().email("Informe um e-mail válido"),
  password: z.string().min(8, "A senha deve ter ao menos 8 caracteres"),
});

type FormData = z.infer<typeof schema>;

type Props = {
  navigation: { navigate: (screen: keyof RootStackParamList) => void };
};

export default function CadastroScreen({ navigation }: Props) {
  const [apiError, setApiError] = useState<string | null>(null);
  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<FormData>({ resolver: zodResolver(schema) });

  const onSubmit = async (data: FormData) => {
    setApiError(null);
    try {
      await registerUser(data);
      navigation.navigate("Login");
    } catch (error) {
      setApiError(error instanceof Error ? error.message : "Erro inesperado");
    }
  };

  return (
    <View>
      <Text>Cadastro</Text>

      <Controller
        control={control}
        name="name"
        render={({ field: { onChange, value } }) => (
          <TextInput
            testID="cadastro-nome"
            placeholder="Nome"
            value={value}
            onChangeText={onChange}
          />
        )}
      />
      {errors.name && <Text>{errors.name.message}</Text>}

      <Controller
        control={control}
        name="email"
        render={({ field: { onChange, value } }) => (
          <TextInput
            testID="cadastro-email"
            placeholder="E-mail"
            value={value}
            onChangeText={onChange}
            autoCapitalize="none"
          />
        )}
      />
      {errors.email && <Text>{errors.email.message}</Text>}

      <Controller
        control={control}
        name="password"
        render={({ field: { onChange, value } }) => (
          <TextInput
            testID="cadastro-senha"
            placeholder="Senha"
            value={value}
            onChangeText={onChange}
            secureTextEntry
          />
        )}
      />
      {errors.password && <Text>{errors.password.message}</Text>}

      {apiError && <Text>{apiError}</Text>}

      <Button testID="cadastro-submit" title="Cadastrar" onPress={handleSubmit(onSubmit)} />

      <Pressable
        testID="ir-para-login"
        onPress={() => navigation.navigate("Login")}
        style={styles.loginLink}
      >
        <Text style={styles.loginLinkText}>Já tenho conta. Entrar</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  loginLink: { marginTop: 20, alignItems: "center", padding: 8 },
  loginLinkText: { color: "#C62828", fontWeight: "600", fontSize: 14 },
});
