import math
from pathlib import Path

import cv2
import mediapipe as mp

MODEL_PATH = Path(__file__).resolve().parents[2] / "models" / "pose_landmarker_lite.task"
SAMPLE_INTERVAL_SECONDS = 0.5

# Índices dos landmarks do MediaPipe Pose (33 pontos) usados nas métricas.
NOSE = 0
LEFT_SHOULDER, RIGHT_SHOULDER = 11, 12
LEFT_ELBOW, RIGHT_ELBOW = 13, 14
LEFT_WRIST, RIGHT_WRIST = 15, 16
LEFT_ANKLE, RIGHT_ANKLE = 27, 28


def _angle(a, b, c) -> float:
    """Ângulo em graus no vértice b, formado pelos pontos a-b-c."""
    ab = (a.x - b.x, a.y - b.y)
    cb = (c.x - b.x, c.y - b.y)
    mag_ab = math.hypot(*ab)
    mag_cb = math.hypot(*cb)
    if mag_ab == 0 or mag_cb == 0:
        return 0.0
    cos_angle = (ab[0] * cb[0] + ab[1] * cb[1]) / (mag_ab * mag_cb)
    cos_angle = max(-1.0, min(1.0, cos_angle))
    return math.degrees(math.acos(cos_angle))


def _elbow_angle(landmarks) -> float:
    left = _angle(landmarks[LEFT_SHOULDER], landmarks[LEFT_ELBOW], landmarks[LEFT_WRIST])
    right = _angle(landmarks[RIGHT_SHOULDER], landmarks[RIGHT_ELBOW], landmarks[RIGHT_WRIST])
    return (left + right) / 2


def _guard_height(landmarks) -> float:
    """Positivo = pulsos abaixo dos ombros (guarda baixa); negativo = guarda alta."""
    shoulder_y = (landmarks[LEFT_SHOULDER].y + landmarks[RIGHT_SHOULDER].y) / 2
    wrist_y = (landmarks[LEFT_WRIST].y + landmarks[RIGHT_WRIST].y) / 2
    return wrist_y - shoulder_y


def _stance_width_ratio(landmarks) -> float:
    shoulder_width = abs(landmarks[LEFT_SHOULDER].x - landmarks[RIGHT_SHOULDER].x)
    ankle_width = abs(landmarks[LEFT_ANKLE].x - landmarks[RIGHT_ANKLE].x)
    if shoulder_width == 0:
        return 1.0
    return ankle_width / shoulder_width


def _variance(values: list) -> float:
    if len(values) < 2:
        return 0.0
    mean = sum(values) / len(values)
    return sum((v - mean) ** 2 for v in values) / len(values)


def extrair_metricas(video_path: str) -> dict:
    """Processa um vídeo curto e retorna métricas agregadas de pose.

    Levanta ValueError se nenhuma pose for detectada (vídeo ruim, sem
    pessoa visível, iluminação ruim etc).
    """
    base_options = mp.tasks.BaseOptions
    pose_landmarker = mp.tasks.vision.PoseLandmarker
    pose_landmarker_options = mp.tasks.vision.PoseLandmarkerOptions
    running_mode = mp.tasks.vision.RunningMode

    # Carrega o modelo como bytes (em vez de model_asset_path) porque a lib
    # nativa do mediapipe falha ao abrir caminhos com caracteres acentuados
    # (ex: "Área de Trabalho") no Windows.
    model_bytes = MODEL_PATH.read_bytes()
    options = pose_landmarker_options(
        base_options=base_options(model_asset_buffer=model_bytes),
        running_mode=running_mode.VIDEO,
    )

    cap = cv2.VideoCapture(video_path)
    fps = cap.get(cv2.CAP_PROP_FPS) or 30
    frame_interval = max(int(fps * SAMPLE_INTERVAL_SECONDS), 1)

    elbow_angles: list[float] = []
    guard_heights: list[float] = []
    stance_ratios: list[float] = []
    nose_x: list[float] = []
    nose_y: list[float] = []

    frame_idx = 0
    try:
        with pose_landmarker.create_from_options(options) as landmarker:
            while True:
                ok, frame = cap.read()
                if not ok:
                    break
                if frame_idx % frame_interval == 0:
                    rgb = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
                    mp_image = mp.Image(image_format=mp.ImageFormat.SRGB, data=rgb)
                    timestamp_ms = int(frame_idx / fps * 1000)
                    result = landmarker.detect_for_video(mp_image, timestamp_ms)
                    if result.pose_landmarks:
                        landmarks = result.pose_landmarks[0]
                        elbow_angles.append(_elbow_angle(landmarks))
                        guard_heights.append(_guard_height(landmarks))
                        stance_ratios.append(_stance_width_ratio(landmarks))
                        nose_x.append(landmarks[NOSE].x)
                        nose_y.append(landmarks[NOSE].y)
                frame_idx += 1
    finally:
        cap.release()

    if not elbow_angles:
        raise ValueError(
            "Nenhuma pose detectada no vídeo. Grave em um local bem iluminado, "
            "com o corpo todo visível."
        )

    return {
        "elbow_angle_avg": sum(elbow_angles) / len(elbow_angles),
        "guard_height_avg": sum(guard_heights) / len(guard_heights),
        "stance_width_ratio": sum(stance_ratios) / len(stance_ratios),
        "head_movement_variance": _variance(nose_x) + _variance(nose_y),
        "frames_analisados": len(elbow_angles),
    }
