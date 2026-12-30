import { useEffect, useId, useRef, type ReactNode } from "react";
import {
  Animated,
  Easing,
  Pressable,
  ScrollView,
  Text as NativeText,
  View,
  useWindowDimensions,
  type PressableProps,
  type StyleProp,
  type TextProps,
  type ViewStyle,
} from "react-native";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Svg, { Circle, ClipPath, Defs, Ellipse, G, Path, RadialGradient, Stop } from "react-native-svg";

import type { Verdict } from "./checker";
import { useReduceMotion } from "./motion";

export const HOLD_ON = {
  mist: "#E3EBF0",
  ink: "#0E2233",
  quiet: "#4A5B69",
  line: "rgba(14,34,51,0.15)",
  white: "#FFFFFF",
  trap: "#B3141B",
  careful: "#F6B21B",
  fine: "#0A6B4A",
  blush: "#F3E6EC",
  sky: "#CFE0EC",
  edge: "#9FB6C7",
} as const;

/** What a screen is painted with. Everything on it takes its colors from here. */
export type Tone = "mist" | "ink" | Verdict;

export const TONES: Record<Tone, { back: string; text: string; solid: string; solidText: string; line: string }> = {
  mist: { back: HOLD_ON.mist, text: HOLD_ON.ink, solid: HOLD_ON.ink, solidText: HOLD_ON.white, line: HOLD_ON.line },
  ink: { back: HOLD_ON.ink, text: HOLD_ON.white, solid: HOLD_ON.white, solidText: HOLD_ON.ink, line: "rgba(255,255,255,0.3)" },
  trap: { back: HOLD_ON.trap, text: HOLD_ON.white, solid: HOLD_ON.white, solidText: HOLD_ON.ink, line: "rgba(255,255,255,0.35)" },
  careful: { back: HOLD_ON.careful, text: HOLD_ON.ink, solid: HOLD_ON.ink, solidText: HOLD_ON.white, line: "rgba(14,34,51,0.3)" },
  fine: { back: HOLD_ON.fine, text: HOLD_ON.white, solid: HOLD_ON.white, solidText: HOLD_ON.ink, line: "rgba(255,255,255,0.35)" },
};

export const HOLD_FONTS = {
  regular: "AtkinsonHyperlegibleNext_400Regular",
  semibold: "AtkinsonHyperlegibleNext_600SemiBold",
  bold: "AtkinsonHyperlegibleNext_700Bold",
} as const;

/** The phone's text size, with a ceiling so that very large type still leaves room for words. */
export function useTextScale(size: number): number {
  const { fontScale } = useWindowDimensions();
  return Math.min(fontScale, size >= 30 ? 1.5 : 2.2);
}

type HoldTextProps = TextProps & { size?: number; weight?: keyof typeof HOLD_FONTS; color?: string };

export function HoldText({ size = 20, weight = "regular", color = HOLD_ON.ink, style, ...props }: HoldTextProps) {
  const real = size * useTextScale(size);
  return (
    <NativeText
      {...props}
      allowFontScaling={false}
      style={[
        { color, fontFamily: HOLD_FONTS[weight], fontSize: real, lineHeight: Math.round(real * (size >= 30 ? 1.1 : 1.35)) },
        style,
      ]}
    />
  );
}

const ICONS = {
  message: ["M4 5h16a1.5 1.5 0 0 1 1.5 1.5v9A1.5 1.5 0 0 1 20 17H10.5L6 20.5V17H4a1.5 1.5 0 0 1-1.5-1.5v-9A1.5 1.5 0 0 1 4 5Z"],
  picture: [
    "M4 4.5h16A1.5 1.5 0 0 1 21.5 6v12a1.5 1.5 0 0 1-1.5 1.5H4A1.5 1.5 0 0 1 2.5 18V6A1.5 1.5 0 0 1 4 4.5Z",
    "m3 16.5 5-5 4.2 4.2L15 13l6 5.5",
    "M15.5 8.6h.01",
  ],
  call: [
    "M6.7 3.4 8.9 3.8c.5.1.9.5 1 1l.5 2.8c.1.5-.1 1-.5 1.3L8.3 10.1a12.4 12.4 0 0 0 5.6 5.6l1.2-1.6c.3-.4.8-.6 1.3-.5l2.8.5c.5.1.9.5 1 1l.4 2.2c.2 1-.6 2-1.6 2.1C11.3 20 4 12.7 4.6 5c.1-1 1.1-1.8 2.1-1.6Z",
  ],
  trap: [
    "M8 12.5V5.8a1.5 1.5 0 0 1 3 0v5",
    "M11 10.5V4.3a1.5 1.5 0 0 1 3 0v6.2",
    "M14 11V6a1.5 1.5 0 0 1 3 0v8.3c0 3.7-2.5 6.2-5.9 6.2-2.5 0-4-1.1-5.2-3.2l-2.3-3.9a1.5 1.5 0 0 1 2.6-1.5L8 14",
  ],
  careful: ["M12 4.5v9.5", "M12 19h.01"],
  fine: ["m4.5 12.8 4.8 4.8L19.5 7"],
  back: ["m14.5 5-7 7 7 7"],
  next: ["m9.5 5 7 7-7 7"],
} as const;
export type IconName = keyof typeof ICONS;

export function Icon({ name, size = 28, color = HOLD_ON.ink, weight = 1.9 }: { name: IconName; size?: number; color?: string; weight?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" accessible={false}>
      {ICONS[name].map((d) => (
        <Path key={d} d={d} stroke={color} strokeWidth={d.endsWith("h.01") ? weight * 1.7 : weight} strokeLinecap="round" strokeLinejoin="round" />
      ))}
    </Svg>
  );
}

type PearlProps = {
  size: number;
  /** A color that soaks into the pearl, from 0 (none) to 1 (all of it). */
  tint?: string;
  soak?: number;
  children?: ReactNode;
};

export function Pearl({ size, tint, soak = 0, children }: PearlProps) {
  const id = "p" + useId().replace(/[^a-zA-Z0-9]/g, "");
  return (
    <View
      accessible={false}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={{ width: size, height: size, alignItems: "center", justifyContent: "center" }}
    >
      <Svg width={size} height={size} viewBox="0 0 300 300" style={{ position: "absolute" }}>
        <Defs>
          <RadialGradient id={id + "a"} cx="36%" cy="30%" r="74%">
            <Stop offset="0%" stopColor="#FFFFFF" />
            <Stop offset="26%" stopColor="#FCF6F8" />
            <Stop offset="50%" stopColor={HOLD_ON.blush} />
            <Stop offset="76%" stopColor={HOLD_ON.sky} />
            <Stop offset="100%" stopColor={HOLD_ON.edge} />
          </RadialGradient>
          <RadialGradient id={id + "b"} cx="50%" cy="50%" r="50%">
            <Stop offset="0%" stopColor="#FFFFFF" stopOpacity={0.72} />
            <Stop offset="100%" stopColor="#FFFFFF" stopOpacity={0} />
          </RadialGradient>
          <ClipPath id={id + "c"}>
            <Circle cx="150" cy="150" r="148" />
          </ClipPath>
        </Defs>
        <G clipPath={`url(#${id}c)`}>
          <Circle cx="150" cy="150" r="148" fill={`url(#${id}a)`} />
          <Ellipse cx="206" cy="236" rx="78" ry="44" fill={`url(#${id}b)`} transform="rotate(-32 206 236)" />
          {tint && soak > 0 ? <Circle cx="150" cy="150" r="148" fill={tint} opacity={soak} /> : null}
          <Ellipse cx="100" cy="72" rx="25" ry="13" fill="#FFFFFF" opacity="0.92" transform="rotate(-34 100 72)" />
        </G>
      </Svg>
      {children ? <View style={{ zIndex: 1 }}>{children}</View> : null}
    </View>
  );
}

/** The pearl above a question: smaller on a short phone, where the words need the room. */
export function usePearlSize(): number {
  const { height } = useWindowDimensions();
  return height < 640 ? 92 : height < 740 ? 120 : 150;
}

export function BreathingPearl({ size }: { size: number }) {
  const scale = useRef(new Animated.Value(1)).current;
  const still = useReduceMotion();
  useEffect(() => {
    if (still) {
      scale.setValue(1);
      return;
    }
    const half = (toValue: number) =>
      Animated.timing(scale, { toValue, duration: 2000, easing: Easing.inOut(Easing.sin), useNativeDriver: true });
    const breath = Animated.loop(Animated.sequence([half(1.03), half(1)]));
    breath.start();
    return () => breath.stop();
  }, [still, scale]);
  return (
    <Animated.View style={{ transform: [{ scale }] }}>
      <Pearl size={size} />
    </Animated.View>
  );
}

/** The pearl at work: a band of light travels around it. */
export function CheckingPearl({ size }: { size: number }) {
  const turn = useRef(new Animated.Value(0)).current;
  const still = useReduceMotion();
  useEffect(() => {
    if (still) return;
    const spin = Animated.loop(Animated.timing(turn, { toValue: 1, duration: 1500, easing: Easing.linear, useNativeDriver: true }));
    spin.start();
    return () => spin.stop();
  }, [still, turn]);
  const rotate = turn.interpolate({ inputRange: [0, 1], outputRange: ["0deg", "360deg"] });
  const outer = size * 1.14;
  return (
    <View style={{ width: outer, height: outer, alignItems: "center", justifyContent: "center" }}>
      <Pearl size={size} />
      <Animated.View style={{ position: "absolute", width: outer, height: outer, transform: [{ rotate }] }}>
        <Svg width={outer} height={outer} viewBox="0 0 342 342">
          <Circle cx="171" cy="171" r="166" fill="none" stroke={HOLD_ON.white} strokeWidth="6" />
          <Circle cx="171" cy="171" r="166" fill="none" stroke={HOLD_ON.ink} strokeWidth="6" strokeDasharray="210 833" strokeLinecap="round" />
        </Svg>
      </Animated.View>
    </View>
  );
}

type HoldButtonProps = Omit<PressableProps, "style" | "children"> & {
  label: string;
  outline?: boolean;
  tone?: Tone;
  tall?: boolean;
  style?: StyleProp<ViewStyle>;
};

export function HoldButton({ label, outline = false, tone = "mist", tall = false, style, disabled, ...props }: HoldButtonProps) {
  const t = TONES[tone];
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      disabled={disabled}
      {...props}
      style={({ pressed }) => [
        {
          minHeight: tall ? 84 : 64,
          borderRadius: 60,
          borderWidth: 2,
          borderColor: outline ? t.text : t.solid,
          backgroundColor: outline ? "transparent" : t.solid,
          paddingHorizontal: 22,
          paddingVertical: 10,
          alignItems: "center",
          justifyContent: "center",
          opacity: disabled ? 0.35 : pressed ? 0.75 : 1,
        },
        style,
      ]}
    >
      <HoldText size={tall ? 28 : 22} weight="semibold" color={outline ? t.text : t.solidText} style={{ textAlign: "center" }}>
        {label}
      </HoldText>
    </Pressable>
  );
}

/** One line in a list that leads somewhere. */
export function Row({ label, note, onPress, tone = "mist", last = false }: { label: string; note?: string; onPress: () => void; tone?: Tone; last?: boolean }) {
  const t = TONES[tone];
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={note ? `${label}. ${note}` : label}
      onPress={onPress}
      style={({ pressed }) => ({
        minHeight: 76,
        flexDirection: "row",
        alignItems: "center",
        gap: 14,
        paddingVertical: 14,
        borderBottomWidth: last ? 0 : 1,
        borderBottomColor: t.line,
        opacity: pressed ? 0.6 : 1,
      })}
    >
      <View style={{ flex: 1 }}>
        <HoldText size={22} weight="semibold" color={t.text}>
          {label}
        </HoldText>
        {note ? (
          <HoldText size={18} color={tone === "mist" ? HOLD_ON.quiet : t.text} numberOfLines={2}>
            {note}
          </HoldText>
        ) : null}
      </View>
      <Icon name="next" size={24} color={t.text} />
    </Pressable>
  );
}

type ScreenProps = {
  children: ReactNode;
  tone?: Tone;
  title?: string;
  /** The words next to the arrow. Leave out for a screen without a way back. */
  back?: string | null;
  onBack?: () => void;
  footer?: ReactNode;
  right?: ReactNode;
};

/** The frame of every screen: a way back on top, room to scroll, and buttons within reach of the thumb. */
export function Screen({ children, tone = "mist", title, back = "Back", onBack, footer, right }: ScreenProps) {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const t = TONES[tone];
  const goBack = onBack ?? (() => (router.canGoBack() ? router.back() : router.replace("/")));
  return (
    <View style={{ flex: 1, backgroundColor: t.back }}>
      <ScrollView
        style={{ flex: 1 }}
        keyboardShouldPersistTaps="handled"
        automaticallyAdjustKeyboardInsets
        contentContainerStyle={{
          flexGrow: 1,
          width: "100%",
          maxWidth: 600,
          alignSelf: "center",
          paddingHorizontal: 22,
          paddingTop: insets.top + 8,
          paddingBottom: footer ? 16 : insets.bottom + 24,
        }}
      >
        <View style={{ minHeight: 56, flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
          {back ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={back}
              onPress={goBack}
              style={({ pressed }) => ({ minHeight: 56, minWidth: 88, marginLeft: -8, flexDirection: "row", alignItems: "center", gap: 4, opacity: pressed ? 0.6 : 1 })}
            >
              <Icon name="back" size={26} color={t.text} />
              <HoldText size={20} weight="semibold" color={t.text}>
                {back}
              </HoldText>
            </Pressable>
          ) : (
            <View />
          )}
          {right}
        </View>
        {title ? (
          <HoldText accessibilityRole="header" size={36} weight="bold" color={t.text} style={{ marginTop: 10 }}>
            {title}
          </HoldText>
        ) : null}
        {children}
      </ScrollView>
      {footer ? (
        <View
          style={{
            width: "100%",
            maxWidth: 600,
            alignSelf: "center",
            paddingHorizontal: 22,
            paddingTop: 10,
            paddingBottom: insets.bottom + 18,
            gap: 12,
          }}
        >
          {footer}
        </View>
      ) : null}
    </View>
  );
}
