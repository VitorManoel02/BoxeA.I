from dataclasses import dataclass

from app.core.vision import _elbow_angle, _guard_height, _stance_width_ratio, _variance


@dataclass
class FakeLandmark:
    x: float
    y: float


def _make_landmarks(overrides: dict) -> list:
    base = {i: FakeLandmark(0.5, 0.5) for i in range(33)}
    base.update(overrides)
    return [base[i] for i in range(33)]


def test_elbow_angle_straight_arm_is_close_to_180():
    landmarks = _make_landmarks(
        {
            11: FakeLandmark(0.4, 0.3),  # left shoulder
            13: FakeLandmark(0.4, 0.5),  # left elbow
            15: FakeLandmark(0.4, 0.7),  # left wrist (straight line down)
            12: FakeLandmark(0.6, 0.3),  # right shoulder
            14: FakeLandmark(0.6, 0.5),  # right elbow
            16: FakeLandmark(0.6, 0.7),  # right wrist (straight line down)
        }
    )
    angle = _elbow_angle(landmarks)
    assert angle > 170


def test_elbow_angle_bent_arm_is_close_to_90():
    landmarks = _make_landmarks(
        {
            11: FakeLandmark(0.4, 0.3),  # left shoulder
            13: FakeLandmark(0.4, 0.5),  # left elbow
            15: FakeLandmark(0.6, 0.5),  # left wrist (perpendicular)
            12: FakeLandmark(0.6, 0.3),  # right shoulder
            14: FakeLandmark(0.6, 0.5),  # right elbow
            16: FakeLandmark(0.4, 0.5),  # right wrist (perpendicular)
        }
    )
    angle = _elbow_angle(landmarks)
    assert 80 < angle < 100


def test_guard_height_wrists_below_shoulders_is_positive():
    landmarks = _make_landmarks(
        {
            11: FakeLandmark(0.4, 0.3),
            12: FakeLandmark(0.6, 0.3),
            15: FakeLandmark(0.4, 0.6),
            16: FakeLandmark(0.6, 0.6),
        }
    )
    assert _guard_height(landmarks) > 0


def test_guard_height_wrists_above_shoulders_is_negative():
    landmarks = _make_landmarks(
        {
            11: FakeLandmark(0.4, 0.5),
            12: FakeLandmark(0.6, 0.5),
            15: FakeLandmark(0.4, 0.2),
            16: FakeLandmark(0.6, 0.2),
        }
    )
    assert _guard_height(landmarks) < 0


def test_stance_width_ratio_equal_widths_is_one():
    landmarks = _make_landmarks(
        {
            11: FakeLandmark(0.4, 0.3),
            12: FakeLandmark(0.6, 0.3),
            27: FakeLandmark(0.4, 0.9),
            28: FakeLandmark(0.6, 0.9),
        }
    )
    assert _stance_width_ratio(landmarks) == 1.0


def test_stance_width_ratio_narrow_stance_is_less_than_one():
    landmarks = _make_landmarks(
        {
            11: FakeLandmark(0.3, 0.3),
            12: FakeLandmark(0.7, 0.3),
            27: FakeLandmark(0.48, 0.9),
            28: FakeLandmark(0.52, 0.9),
        }
    )
    assert _stance_width_ratio(landmarks) < 0.5


def test_variance_of_constant_values_is_zero():
    assert _variance([0.5, 0.5, 0.5]) == 0.0


def test_variance_increases_with_spread():
    low_spread = _variance([0.5, 0.51, 0.49])
    high_spread = _variance([0.1, 0.9, 0.3])
    assert high_spread > low_spread
