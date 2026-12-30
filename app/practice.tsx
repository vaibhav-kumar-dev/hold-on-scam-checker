import { useMemo, useRef, useState } from "react";
import { Animated, Easing, PanResponder, View, useWindowDimensions } from "react-native";
import * as Haptics from "expo-haptics";
import { useRouter } from "expo-router";

import { checkMessage } from "@/lib/checker";
import { HOLD_ON, HoldButton, HoldText, Pearl, Screen, TONES } from "@/lib/hold-on-ui";
import { MarkedMessage } from "@/lib/mark";
import { useReduceMotion } from "@/lib/motion";
import { CARDS, type Card } from "@/lib/practice";

const TRAPS = CARDS.filter((c) => c.answer === "trap").length;

export default function Practice() {
  const router = useRouter();
  const still = useReduceMotion();
  const { width } = useWindowDimensions();
  const [at, setAt] = useState(0);
  const [said, setSaid] = useState<"trap" | "real" | null>(null);
  const [missed, setMissed] = useState<Card[]>([]);
  const drag = useRef(new Animated.Value(0)).current;
  const card = CARDS[at];

  const answer = useRef<(a: "trap" | "real") => void>(() => undefined);
  answer.current = (a) => {
    if (!card || said) return;
    const right = a === card.answer;
    Haptics.notificationAsync(right ? Haptics.NotificationFeedbackType.Success : Haptics.NotificationFeedbackType.Error).catch(() => undefined);
    if (!right) setMissed((m) => [...m, card]);
    if (still) {
      drag.setValue(0);
      setSaid(a);
      return;
    }
    Animated.timing(drag, { toValue: a === "trap" ? -width : width, duration: 220, easing: Easing.in(Easing.quad), useNativeDriver: true }).start(() => {
      setSaid(a);
      drag.setValue(0);
    });
  };

  const pan = useMemo(
    () =>
      PanResponder.create({
        onMoveShouldSetPanResponder: (_, g) => Math.abs(g.dx) > 10 && Math.abs(g.dx) > Math.abs(g.dy) * 1.4,
        onPanResponderMove: (_, g) => drag.setValue(g.dx),
        onPanResponderRelease: (_, g) => {
          if (Math.abs(g.dx) > 90 || Math.abs(g.vx) > 0.7) answer.current(g.dx < 0 ? "trap" : "real");
          else Animated.spring(drag, { toValue: 0, useNativeDriver: true }).start();
        },
        onPanResponderTerminate: () => Animated.spring(drag, { toValue: 0, useNativeDriver: true }).start(),
      }),
    [drag],
  );

  if (!card) {
    const through = missed.filter((c) => c.answer === "trap");
    const scared = missed.length - through.length;
    return (
      <Screen
        footer={
          <>
            <HoldButton
              label="Play again"
              onPress={() => {
                setAt(0);
                setSaid(null);
                setMissed([]);
              }}
            />
            <HoldButton label="Done" outline onPress={() => router.back()} />
          </>
        }
      >
        <View style={{ marginTop: 8 }}>
          <Pearl size={120} />
          <HoldText accessibilityRole="header" size={40} weight="bold" style={{ marginTop: 22 }}>
            You caught {TRAPS - through.length} of {TRAPS} traps.
          </HoldText>
          <HoldText size={22} style={{ marginTop: 10 }}>
            {through.length === 0 && scared === 0
              ? "Not one got past you."
              : scared > 0
                ? `You also stopped ${scared} real ${scared === 1 ? "message" : "messages"}. That is the better mistake to make.`
                : "These got through. Look at the words in the dark boxes."}
          </HoldText>
          {through.map((c) => (
            <View key={c.id} style={{ marginTop: 24, paddingTop: 20, borderTopWidth: 1, borderTopColor: HOLD_ON.line }}>
              <MarkedMessage text={c.message} quotes={checkMessage(c.message).reasons.map((r) => r.quote)} tone="mist" size={20} />
              <HoldText weight="semibold" style={{ marginTop: 10 }}>
                {c.why}
              </HoldText>
            </View>
          ))}
        </View>
      </Screen>
    );
  }

  if (said) {
    const right = said === card.answer;
    const tone = card.answer === "trap" ? "trap" : "fine";
    return (
      <Screen
        tone={tone}
        back={null}
        footer={
          <HoldButton
            tone={tone}
            tall
            label={at === CARDS.length - 1 ? "See how you did" : "Next one"}
            onPress={() => {
              setSaid(null);
              setAt(at + 1);
            }}
          />
        }
      >
        <View style={{ flex: 1, justifyContent: "center", paddingVertical: 20 }}>
          <HoldText size={24} color={TONES[tone].text}>
            {right ? "You are right." : "Not this time."}
          </HoldText>
          <HoldText accessibilityRole="header" accessibilityLiveRegion="polite" size={44} weight="bold" color={TONES[tone].text} style={{ marginTop: 6 }}>
            {card.answer === "trap" ? "It is a trap." : "It is real."}
          </HoldText>
          <HoldText size={24} color={TONES[tone].text} style={{ marginTop: 14 }}>
            {card.why}
          </HoldText>
        </View>
      </Screen>
    );
  }

  // The answer shows through the card as it is pulled to one side.
  const lean = {
    trap: drag.interpolate({ inputRange: [-170, -30], outputRange: [1, 0], extrapolate: "clamp" }),
    fine: drag.interpolate({ inputRange: [30, 170], outputRange: [0, 1], extrapolate: "clamp" }),
  };
  return (
    <Screen
      right={
        <HoldText size={20} color={HOLD_ON.quiet} accessibilityLabel={`Message ${at + 1} of ${CARDS.length}`}>
          {at + 1} of {CARDS.length}
        </HoldText>
      }
      title="Real or trap?"
      footer={
        <View style={{ flexDirection: "row", gap: 12 }}>
          <HoldButton label="Trap" tall outline style={{ flex: 1 }} onPress={() => answer.current("trap")} />
          <HoldButton label="Real" tall outline style={{ flex: 1 }} onPress={() => answer.current("real")} />
        </View>
      }
    >
      <View style={{ flex: 1, justifyContent: "center", paddingVertical: 20 }}>
        <Animated.View
          {...pan.panHandlers}
          style={{
            borderRadius: 34,
            backgroundColor: HOLD_ON.white,
            overflow: "hidden",
            transform: [{ translateX: drag }, { rotate: drag.interpolate({ inputRange: [-400, 400], outputRange: ["-9deg", "9deg"] }) }],
          }}
        >
          <Animated.View
            style={{ padding: 26, minHeight: 260, opacity: drag.interpolate({ inputRange: [-150, -40, 40, 150], outputRange: [0, 1, 1, 0], extrapolate: "clamp" }) }}
          >
            <HoldText size={18} color={HOLD_ON.quiet}>
              {card.kind === "call" ? "On the phone" : card.kind === "email" ? "Email from" : "Text from"}
            </HoldText>
            <HoldText size={24} weight="bold">
              {card.from}
            </HoldText>
            <HoldText size={24} style={{ marginTop: 16 }}>
              {card.message}
            </HoldText>
          </Animated.View>
          {(["trap", "fine"] as const).map((side) => (
            <Animated.View
              key={side}
              pointerEvents="none"
              style={{
                position: "absolute",
                top: 0,
                bottom: 0,
                left: 0,
                right: 0,
                alignItems: "center",
                justifyContent: "center",
                backgroundColor: TONES[side].back,
                opacity: lean[side],
              }}
            >
              <HoldText size={54} weight="bold" color={TONES[side].text}>
                {side === "trap" ? "Trap" : "Real"}
              </HoldText>
            </Animated.View>
          ))}
        </Animated.View>
        <HoldText size={18} color={HOLD_ON.quiet} style={{ marginTop: 16, textAlign: "center" }}>
          Drag it left for a trap, right for real.
        </HoldText>
      </View>
    </Screen>
  );
}
