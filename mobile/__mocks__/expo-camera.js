import React from "react";
import { View } from "react-native";

let recordResolve = null;

export function useCameraPermissions() {
  return [{ granted: true }, jest.fn(), jest.fn()];
}

export function useMicrophonePermissions() {
  return [{ granted: true }, jest.fn(), jest.fn()];
}

export const CameraView = React.forwardRef((props, ref) => {
  React.useImperativeHandle(ref, () => ({
    recordAsync: () =>
      new Promise((resolve) => {
        recordResolve = resolve;
      }),
    stopRecording: () => {
      if (recordResolve) {
        recordResolve({ uri: "file:///mock/video.mp4" });
        recordResolve = null;
      }
    },
  }));
  return <View testID="mock-camera-view" />;
});
