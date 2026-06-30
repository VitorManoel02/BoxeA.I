import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import React from "react";

import type { RootStackParamList } from "./src/navigation/types";
import AnamneseEstiloScreen from "./src/screens/AnamneseEstiloScreen";
import AnamneseFormularioScreen from "./src/screens/AnamneseFormularioScreen";
import CadastroScreen from "./src/screens/CadastroScreen";
import HomeScreen from "./src/screens/HomeScreen";
import LoginScreen from "./src/screens/LoginScreen";

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function App() {
  return (
    <NavigationContainer>
      <Stack.Navigator initialRouteName="Cadastro">
        <Stack.Screen name="Cadastro" component={CadastroScreen} />
        <Stack.Screen name="Login" component={LoginScreen} />
        <Stack.Screen name="AnamneseFormulario" component={AnamneseFormularioScreen} />
        <Stack.Screen name="AnamneseEstilo" component={AnamneseEstiloScreen} />
        <Stack.Screen name="Home" component={HomeScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
