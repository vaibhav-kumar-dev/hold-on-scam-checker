import { useState } from "react";
import { Linking, Pressable, View } from "react-native";
import * as Haptics from "expo-haptics";
import { useRouter } from "expo-router";

import { REPORT, SLIPS } from "@/lib/help";
import { useHoldOn } from "@/lib/hold-on-state";
import { HOLD_ON, HoldButton, HoldText, Icon, Row, Screen } from "@/lib/hold-on-ui";

export default function Help() {
  const router = useRouter();
  const { country } = useHoldOn();
  const [chosen, setChosen] = useState<string | null>(null);
  const [done, setDone] = useState<string[]>([]);
  const slip = SLIPS.find((s) => s.id === chosen);

  if (!slip)
    return (
      <Screen title="What happened?">
        <HoldText size={22} style={{ marginTop: 10 }}>
          It happens to careful people every day. A few quick steps now make a big difference.
        </HoldText>
        <View style={{ marginTop: 18 }}>
          {SLIPS.map((s, i) => (
            <Row key={s.id} label={s.title} onPress={() => setChosen(s.id)} last={i === SLIPS.length - 1} />
          ))}
        </View>
      </Screen>
    );

  const report = REPORT[country];
  const phone = report.phone;
  const site = report.site;
  const tick = (step: string) => {
    Haptics.selectionAsync().catch(() => undefined);
    setDone((d) => (d.includes(step) ? d.filter((x) => x !== step) : [...d, step]));
  };

  return (
    <Screen title={slip.title} onBack={() => setChosen(null)}>
      <HoldText size={20} color={HOLD_ON.quiet} style={{ marginTop: 8 }}>
        From top to bottom. Tap a step when it is done.
      </HoldText>
      <View style={{ marginTop: 14 }}>
        {slip.steps.map((step) => {
          const ok = done.includes(step);
          return (
            <Pressable
              key={step}
              accessibilityRole="checkbox"
              accessibilityState={{ checked: ok }}
              accessibilityLabel={step}
              onPress={() => tick(step)}
              style={{ flexDirection: "row", gap: 16, paddingVertical: 16, borderBottomWidth: 1, borderBottomColor: HOLD_ON.line }}
            >
              <View
                style={{
                  width: 40,
                  height: 40,
                  borderRadius: 20,
                  borderWidth: 2,
                  borderColor: HOLD_ON.ink,
                  backgroundColor: ok ? HOLD_ON.ink : "transparent",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                {ok ? <Icon name="fine" size={24} color={HOLD_ON.white} weight={2.6} /> : null}
              </View>
              <HoldText size={22} color={ok ? HOLD_ON.quiet : HOLD_ON.ink} style={{ flex: 1, paddingTop: 4 }}>
                {step}
              </HoldText>
            </Pressable>
          );
        })}
      </View>

      <HoldText accessibilityRole="header" size={26} weight="bold" style={{ marginTop: 34 }}>
        Report it
      </HoldText>
      <HoldText size={22} style={{ marginTop: 8 }}>
        {country === "other" ? report.who : `${report.who}, ${report.name}`}
      </HoldText>
      <HoldText size={20} color={HOLD_ON.quiet} style={{ marginTop: 4 }}>
        {report.note}
      </HoldText>
      <View style={{ marginTop: 18, gap: 12 }}>
        {phone ? <HoldButton label={`Call ${phone}`} onPress={() => Linking.openURL(`tel:${phone.replace(/[^\d+]/g, "")}`).catch(() => undefined)} /> : null}
        {site ? <HoldButton label="Open the website" outline onPress={() => Linking.openURL(site).catch(() => undefined)} /> : null}
      </View>
      <Pressable accessibilityRole="button" onPress={() => router.push("/settings")} style={{ minHeight: 60, justifyContent: "center", marginTop: 8 }}>
        <HoldText weight="semibold" style={{ textDecorationLine: "underline" }}>
          Change the country
        </HoldText>
      </Pressable>
    </Screen>
  );
}
