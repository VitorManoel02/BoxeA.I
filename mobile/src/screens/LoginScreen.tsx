import { zodResolver } from "@hookform/resolvers/zod";
import React, { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { Button, Text, TextInput, View } from "react-native";
import { z } from "zod";

import { login } from "../api/client";
import { setAccessToken } from "../api/session";
import type { RootStackParamList } from "../navigation/types";

const schema = z.object({
  email: z.string().email("Informe um e-mail válido"),
  password: z.string().min(1, "Informe sua senha"),
});

type FormData = z.infer<typeof schema>;

type Props = {
  navigation: { navigate: (screen: keyof RootStackParamList) => void };
};

export default function LoginScreen({ navigation }: Props) {
  const [apiError, setApiError] = useState<string | null>(null);
  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<FormData>({ resolver: zodResolver(schema) });

  const onSubmit = async (data: FormData) => {
    setApiError(null);
    try {
      const { access_token } = await login(data);
      setAccessToken(access_token);
      navigation.navigate("AnamneseFormulario");
    } catch (error) {
      setApiError(error instanceof Error ? error.message : "Erro inesperado");
    }
  };

  return (
    <View>
      <Text>Login</Text>

      <Controller
        control={control}
        name="email"
        render={({ field: { onChange, value } }) => (
          <TextInput
            testID="login-email"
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
            testID="login-senha"
            placeholder="Senha"
            value={value}
            onChangeText={onChange}
            secureTextEntry
          />
        )}
      />
      {errors.password && <Text>{errors.password.message}</Text>}

      {apiError && <Text>{apiError}</Text>}

      <Button testID="login-submit" title="Entrar" onPress={handleSubmit(onSubmit)} />
    </View>
  );
}
