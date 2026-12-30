import { useState } from "react";
import { View } from "react-native";
import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";

import { CALL_QUESTIONS, checkCall, type CallAnswers } from "@/lib/checker";
import { useHoldOn } from "@/lib/hold-on-state";
import { HOLD_ON, HoldButton, HoldText, Icon, Pearl, Screen, usePearlSize } from "@/lib/hold-on-ui";

type Step = "start" | "hang-up" | number;

export default function Call() {
  const router = useRouter();
  const { show } = useHoldOn();
  const pearl = usePearlSize();
  const [step, setStep] = useState<Step>("start");
  const [answers, setAnswers] = useState<CallAnswers>({});

  if (step === "start")
    return (
      <Screen
        footer={
          <>
            <HoldButton label="Yes, right now" tall onPress={() => setStep("hang-up")} />
            <HoldButton label="No, it is over" tall outline onPress={() => setStep(0)} />
          </>
        }
      >
        <View style={{ flex: 1, justifyContent: "center", paddingVertical: 20 }}>
          <Pearl size={pearl}>
            <Icon name="call" size={pearl * 0.36} />
          </Pearl>
          <HoldText accessibilityRole="header" size={38} weight="bold" style={{ marginTop: 28 }}>
            Are they on the phone right now?
          </HoldText>
        </View>
      </Screen>
    );

  if (step === "hang-up")
    return (
      <Screen tone="ink" onBack={() => setStep("start")} footer={<HoldButton tone="ink" tall label="I hung up" onPress={() => setStep(0)} />}>
        <StatusBar style="light" />
        <View style={{ flex: 1, justifyContent: "center", paddingVertical: 20 }}>
          <HoldText size={24} color={HOLD_ON.white}>
            Say this, then hang up:
          </HoldText>
          <HoldText accessibilityRole="header" size={54} weight="bold" color={HOLD_ON.white} style={{ marginTop: 14 }}>
            I will call you back myself.
          </HoldText>
          <HoldText size={22} color={HOLD_ON.white} style={{ marginTop: 22 }}>
            You do not have to wait for an answer. Someone honest will not mind.
          </HoldText>
        </View>
      </Screen>
    );

  const question = CALL_QUESTIONS[step];
  if (!question) return null;
  const yes = CALL_QUESTIONS.slice(0, step).filter((q) => answers[q.id]).length;

  const answer = (said: boolean) => {
    const next = { ...answers, [question.id]: said };
    setAnswers(next);
    if (step < CALL_QUESTIONS.length - 1) {
      setStep(step + 1);
      return;
    }
    show("call", "A phone call", checkCall(next));
    router.push("/answer");
  };

  return (
    <Screen
      onBack={() => setStep(step === 0 ? "start" : step - 1)}
      right={
        <HoldText size={20} color={HOLD_ON.quiet} accessibilityLabel={`Question ${step + 1} of ${CALL_QUESTIONS.length}`}>
          {step + 1} of {CALL_QUESTIONS.length}
        </HoldText>
      }
      footer={
        <View style={{ flexDirection: "row", gap: 12 }}>
          <HoldButton label="Yes" tall outline style={{ flex: 1 }} onPress={() => answer(true)} />
          <HoldButton label="No" tall outline style={{ flex: 1 }} onPress={() => answer(false)} />
        </View>
      }
    >
      <View style={{ flex: 1, justifyContent: "center", paddingVertical: 20 }}>
        <Pearl size={pearl} tint={HOLD_ON.trap} soak={Math.min(yes * 0.24, 0.9)} />
        <HoldText accessibilityRole="header" accessibilityLiveRegion="polite" size={38} weight="bold" style={{ marginTop: 28 }}>
          {question.ask}
        </HoldText>
      </View>
    </Screen>
  );
}
