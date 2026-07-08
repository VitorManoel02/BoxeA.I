import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import React from "react";

import HomeScreen from "../screens/HomeScreen";
import ModulosScreen from "../screens/ModulosScreen";
import PerfilScreen from "../screens/PerfilScreen";
import type { MainTabParamList } from "./types";

const PRIMARY = "#ff3b30";
const PANEL = "#17171a";

const Tab = createBottomTabNavigator<MainTabParamList>();

export default function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: PRIMARY,
        tabBarInactiveTintColor: "rgba(255,255,255,0.45)",
        tabBarStyle: { backgroundColor: PANEL, borderTopColor: "rgba(255,255,255,0.06)" },
      }}
    >
      <Tab.Screen name="Inicio" component={HomeScreen} options={{ tabBarLabel: "Início" }} />
      <Tab.Screen name="Modulos" component={ModulosScreen} options={{ tabBarLabel: "Módulos" }} />
      <Tab.Screen name="Perfil" component={PerfilScreen} options={{ tabBarLabel: "Perfil" }} />
    </Tab.Navigator>
  );
}
