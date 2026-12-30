import { useEffect, useState } from "react";
import { AccessibilityInfo } from "react-native";

/** Whether the person asked the phone for less movement. It follows the setting while the app is open. */
export function useReduceMotion(): boolean {
  const [still, setStill] = useState(false);
  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled().then(setStill, () => undefined);
    const watch = AccessibilityInfo.addEventListener("reduceMotionChanged", setStill);
    return () => watch.remove();
  }, []);
  return still;
}
