import { useCallback, useEffect, useRef, useState } from "react";
import { AccessibilityInfo, Animated, Easing, Pressable, View, useWindowDimensions } from "react-native";
import * as Haptics from "expo-haptics";
import { Redirect, useRouter } from "expo-router";
import * as Speech from "expo-speech";
import { StatusBar } from "expo-status-bar";

import { askPerson, askText } from "@/lib/ask";
import type { Verdict } from "@/lib/checker";
import { useHoldOn, type Kind } from "@/lib/hold-on-state";
import { CheckingPearl, HOLD_ON, HoldButton, HoldText, Icon, Pearl, Screen, TONES } from "@/lib/hold-on-ui";
import { MarkedMessage } from "@/lib/mark";
import { useReduceMotion } from "@/lib/motion";
import { tellPage } from "@/lib/tell-page";

const LOOKING: Record<Kind, string[]> = {
  message: ["Reading it", "Looking at the link", "Looking for pressure"],
  picture: ["Reading it", "Looking at the link", "Looking for pressure"],
  call: ["Adding up your answers"],
};
const BUZZ: Record<Verdict, Haptics.NotificationFeedbackType> = {
  trap: Haptics.NotificationFeedbackType.Error,
  careful: Haptics.NotificationFeedbackType.Warning,
  fine: Haptics.NotificationFeedbackType.Success,
};

export default function Answer() {
  const { current } = useHoldOn();
  if (!current) return <Redirect href="/" />;
  // A new check starts this screen from the beginning.
  return <Play key={current.id} />;
}

function Play() {
  const { current, seen } = useHoldOn();
  const still = useReduceMotion();
  const { width, height } = useWindowDimensions();
  const [phase, setPhase] = useState<"looking" | "filling" | "told">(current?.fresh ? "looking" : "told");
  const [step, setStep] = useState(0);
  const grow = useRef(new Animated.Value(0)).current;
  const steps = LOOKING[current?.kind ?? "message"];
  const verdict = current?.result.verdict ?? "careful";
  const title = current?.result.title ?? "";
  const line = current?.result.line ?? "";

  // Long enough to see that the message is really being read, short enough not to wait.
  useEffect(() => {
    if (phase !== "looking") return;
    const each = Math.max(520, 1450 / steps.length);
    const timers = steps.map((_, i) => setTimeout(() => (i < steps.length - 1 ? setStep(i + 1) : setPhase(still ? "told" : "filling")), each * (i + 1)));
    return () => timers.forEach(clearTimeout);
  }, [phase, steps, still]);

  useEffect(() => {
    if (phase !== "filling") return;
    tellPage(verdict);
    const fill = Animated.timing(grow, { toValue: 1, duration: 520, easing: Easing.inOut(Easing.cubic), useNativeDriver: true });
    fill.start(({ finished }) => finished && setPhase("told"));
    return () => fill.stop();
  }, [phase, grow, verdict]);

  const wasFresh = useRef(current?.fresh ?? false);
  useEffect(() => {
    if (phase !== "told" || !wasFresh.current) return;
    wasFresh.current = false;
    Haptics.notificationAsync(BUZZ[verdict]).catch(() => undefined);
    AccessibilityInfo.announceForAccessibility(`${title} ${line}`);
    seen();
  }, [phase, verdict, title, line, seen]);

  if (phase === "told") return <Told />;

  const pearl = Math.min(width * 0.62, height * 0.4, 300);
  const whole = Math.hypot(width, height) * 1.04;
  return (
    <View style={{ flex: 1, backgroundColor: HOLD_ON.mist, alignItems: "center", justifyContent: "center" }}>
      <CheckingPearl size={pearl} />
      <HoldText
        accessibilityLiveRegion="polite"
        size={26}
        weight="semibold"
        style={{ position: "absolute", left: 22, right: 22, top: height / 2 + pearl * 0.57 + 26, textAlign: "center" }}
      >
        {steps[step]}
      </HoldText>
      <Animated.View
        pointerEvents="none"
        style={{
          position: "absolute",
          width: whole,
          height: whole,
          borderRadius: whole / 2,
          left: (width - whole) / 2,
          top: (height - whole) / 2,
          backgroundColor: TONES[verdict].back,
          opacity: grow.interpolate({ inputRange: [0, 0.12, 1], outputRange: [0, 1, 1] }),
          transform: [{ scale: grow.interpolate({ inputRange: [0, 0.12, 1], outputRange: [pearl / whole, pearl / whole, 1] }) }],
        }}
      />
    </View>
  );
}

function Told() {
  const router = useRouter();
  const { current, person } = useHoldOn();
  const still = useReduceMotion();
  const shown = useRef(new Animated.Value(still ? 1 : 0)).current;
  const [talking, setTalking] = useState(false);

  useEffect(() => {
    if (!still) Animated.timing(shown, { toValue: 1, duration: 220, useNativeDriver: true }).start();
    return () => {
      Speech.stop();
      tellPage(null);
    };
  }, [shown, still]);

  const told = current?.result.verdict ?? null;
  useEffect(() => tellPage(told), [told]);

  const leave = useCallback(() => (router.canDismiss() ? router.dismissAll() : router.replace("/")), [router]);
  if (!current) return null;
  const { result, text, kind } = current;
  const tone = result.verdict;
  const t = TONES[tone];

  const read = () => {
    if (talking) {
      Speech.stop();
      setTalking(false);
      return;
    }
    const words = [result.title, result.line, ...result.reasons.map((r) => r.why), "Do this now.", ...result.steps].join(" ");
    setTalking(true);
    Speech.speak(words, { rate: 0.92, onDone: () => setTalking(false), onStopped: () => setTalking(false), onError: () => setTalking(false) });
  };
  const ask = () => (person ? askPerson(person, askText(current)) : router.push("/my-person"));

  const again = <HoldButton key="again" label="Check another one" tone={tone} outline={tone !== "fine"} onPress={leave} />;
  const askButton = <HoldButton key="ask" label={person ? `Ask ${person.name}` : "Ask someone I trust"} tone={tone} outline={tone === "fine"} onPress={ask} />;
  const late = <HoldButton key="late" label="I already tapped or paid" tone={tone} outline onPress={() => router.push("/help")} />;
  const aloud = <HoldButton key="aloud" label={talking ? "Stop reading" : "Read it to me"} tone={tone} outline onPress={read} />;

  return (
    <Screen
      tone={tone}
      back={null}
      right={
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Close"
          onPress={leave}
          style={({ pressed }) => ({ flex: 1, minHeight: 56, alignItems: "flex-end", justifyContent: "center", opacity: pressed ? 0.6 : 1 })}
        >
          <HoldText size={20} weight="semibold" color={t.text}>
            Close
          </HoldText>
        </Pressable>
      }
    >
      <StatusBar style={tone === "careful" ? "dark" : "light"} />
      <Animated.View style={{ opacity: shown }}>
        <Pearl size={96}>
          <Icon name={tone} size={46} color={tone === "careful" ? HOLD_ON.ink : t.back} weight={2.3} />
        </Pearl>
        <HoldText accessibilityRole="header" size={44} weight="bold" color={t.text} style={{ marginTop: 20 }}>
          {result.title.replace(". ", ".\n")}
        </HoldText>
        <HoldText size={24} color={t.text} style={{ marginTop: 10 }}>
          {result.line}
        </HoldText>

        {kind !== "call" ? (
          <View style={{ marginTop: 28, paddingTop: 24, borderTopWidth: 1, borderTopColor: t.line }}>
            <MarkedMessage text={text} quotes={result.reasons.map((r) => r.quote)} tone={tone} />
          </View>
        ) : null}

        {result.reasons.length > 0 ? (
          <View style={{ marginTop: 28, gap: 20 }}>
            {result.reasons.map((r) => (
              <View key={r.quote + r.why}>
                <HoldText size={20} weight="bold" color={t.text}>
                  {kind === "call" ? r.quote : `\u201C${r.quote}\u201D`}
                </HoldText>
                <HoldText size={20} color={t.text} style={{ marginTop: 2 }}>
                  {r.why}
                </HoldText>
              </View>
            ))}
          </View>
        ) : null}

        <View style={{ marginTop: 28, paddingTop: 24, borderTopWidth: 1, borderTopColor: t.line }}>
          <HoldText accessibilityRole="header" size={26} weight="bold" color={t.text}>
            Do this now
          </HoldText>
          {result.steps.map((s, i) => (
            <View key={s} style={{ flexDirection: "row", marginTop: 12 }}>
              <HoldText size={22} weight="bold" color={t.text} style={{ width: 32 }}>
                {i + 1}
              </HoldText>
              <HoldText size={22} color={t.text} style={{ flex: 1 }}>
                {s}
              </HoldText>
            </View>
          ))}
        </View>

        <View style={{ marginTop: 32, gap: 12 }}>{tone === "fine" ? [again, askButton, aloud] : [askButton, late, aloud, again]}</View>
      </Animated.View>
    </Screen>
  );
}
