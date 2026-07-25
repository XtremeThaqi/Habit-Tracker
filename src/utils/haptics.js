import * as Haptics from "expo-haptics";
let enabled = true;

export function setHaptics(value) {
  enabled = value;
}

export function triggerHaptic(type = "light") {
  if (!enabled) return;
  if (type === "success") {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  } else if (type === "warning") {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
  } else {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  }
}