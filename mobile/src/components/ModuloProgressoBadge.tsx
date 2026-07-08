import React from "react";
import { StyleSheet, Text, View } from "react-native";
import Svg, { Circle, G, Line } from "react-native-svg";

const PRIMARY = "#ff3b30";
const PANEL = "#17171a";
const TRILHA = "rgba(0,0,0,0.45)";

const SIZE = 40;
const STROKE = 4;
const RADIUS = (SIZE - STROKE) / 2;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;
const CENTER = SIZE / 2;
const TOTAL_SEGMENTOS = 6;
const NAO_INICIADO_FRACAO = 0.05;

type Props = {
  ordem: number;
  /** Exercícios já começados dentro do módulo, de 0 a 6. */
  progresso: number;
};

export default function ModuloProgressoBadge({ ordem, progresso }: Props) {
  const fracaoPreenchida =
    progresso <= 0 ? NAO_INICIADO_FRACAO : Math.min(progresso, TOTAL_SEGMENTOS) / TOTAL_SEGMENTOS;
  const preenchido = CIRCUMFERENCE * fracaoPreenchida;
  const resto = CIRCUMFERENCE - preenchido;

  return (
    <View style={styles.wrapper}>
      <Svg width={SIZE} height={SIZE}>
        <Circle cx={CENTER} cy={CENTER} r={RADIUS} stroke={TRILHA} strokeWidth={STROKE} fill="none" />
        <G rotation={-90} origin={`${CENTER}, ${CENTER}`}>
          <Circle
            testID="progresso-arco"
            cx={CENTER}
            cy={CENTER}
            r={RADIUS}
            stroke={PRIMARY}
            strokeWidth={STROKE}
            strokeLinecap="round"
            strokeDasharray={[preenchido, resto]}
            fill="none"
          />
        </G>
        {Array.from({ length: TOTAL_SEGMENTOS }).map((_, i) => {
          const angulo = (-90 + (360 / TOTAL_SEGMENTOS) * i) * (Math.PI / 180);
          const raioInterno = RADIUS - STROKE / 2 - 1;
          const raioExterno = RADIUS + STROKE / 2 + 1;
          return (
            <Line
              key={i}
              testID={`separador-${i}`}
              x1={CENTER + raioInterno * Math.cos(angulo)}
              y1={CENTER + raioInterno * Math.sin(angulo)}
              x2={CENTER + raioExterno * Math.cos(angulo)}
              y2={CENTER + raioExterno * Math.sin(angulo)}
              stroke={PANEL}
              strokeWidth={1.5}
            />
          );
        })}
      </Svg>
      <View style={styles.numero} pointerEvents="none">
        <Text style={styles.numeroText}>{ordem}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { width: SIZE, height: SIZE, alignItems: "center", justifyContent: "center" },
  numero: { ...StyleSheet.absoluteFillObject, alignItems: "center", justifyContent: "center" },
  numeroText: { fontSize: 14, fontWeight: "800", color: PRIMARY },
});
