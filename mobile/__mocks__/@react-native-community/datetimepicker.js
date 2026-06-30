import React from "react";
import { Pressable, Text } from "react-native";

export default function MockDateTimePicker({ testID, onChange }) {
  return (
    <Pressable
      testID={testID ?? "mock-date-time-picker"}
      onPress={() => onChange({ type: "set" }, new Date(2000, 0, 15))}
    >
      <Text>mock-date-picker</Text>
    </Pressable>
  );
}
