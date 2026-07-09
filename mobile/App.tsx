import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import React from "react";

import { useAuthRestore } from "./src/hooks/useAuthRestore";
import MainTabs from "./src/navigation/MainTabs";
import type { RootStackParamList } from "./src/navigation/types";
import AnamneseEstiloScreen from "./src/screens/AnamneseEstiloScreen";
import AuthScreen from "./src/screens/AuthScreen";
import GravarAnaliseScreen from "./src/screens/GravarAnaliseScreen";
import OnboardingScreen from "./src/screens/OnboardingScreen";
import PlanoTreinoScreen from "./src/screens/PlanoTreinoScreen";
import ResultadoAnaliseScreen from "./src/screens/ResultadoAnaliseScreen";

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function App() {
  const { isReady, initialRoute } = useAuthRestore();

  if (!isReady) return null;

  return (
    <NavigationContainer>
      <Stack.Navigator initialRouteName={initialRoute}>
        <Stack.Screen name="Auth" component={AuthScreen} />
        <Stack.Screen name="Onboarding" component={OnboardingScreen} />
        <Stack.Screen name="AnamneseEstilo" component={AnamneseEstiloScreen} />
        <Stack.Screen name="Home" component={MainTabs} />
        <Stack.Screen name="PlanoTreino" component={PlanoTreinoScreen} />
        <Stack.Screen name="GravarAnalise" component={GravarAnaliseScreen} />
        <Stack.Screen name="ResultadoAnalise" component={ResultadoAnaliseScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
