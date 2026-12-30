import { useState } from "react";
import { Pressable, View } from "react-native";
import { useRouter } from "expo-router";

import { useHoldOn } from "@/lib/hold-on-state";
import { HOLD_ON, HoldButton, HoldText, Icon, Screen, TONES } from "@/lib/hold-on-ui";

function when(iso: string): string {
  const d = new Date(iso);
  const time = d.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" });
  const days = Math.round((new Date().setHours(0, 0, 0, 0) - new Date(iso).setHours(0, 0, 0, 0)) / 86400000);
  if (days <= 0) return `Today, ${time}`;
  if (days === 1) return `Yesterday, ${time}`;
  return d.toLocaleDateString(undefined, { day: "numeric", month: "long" });
}

export default function PastChecks() {
  const router = useRouter();
  const { history, open, clearHistory } = useHoldOn();
  const [sure, setSure] = useState(false);

  if (history.length === 0)
    return (
      <Screen title="Nothing here yet" footer={<HoldButton label="Check a message" onPress={() => router.replace("/message")} />}>
        <HoldText size={22} style={{ marginTop: 10 }}>
          What you check is kept here, on this phone only, so you can look at it again.
        </HoldText>
      </Screen>
    );

  return (
    <Screen title="Past checks">
      <View style={{ marginTop: 14 }}>
        {history.map((c) => (
          <Pressable
            key={c.id}
            accessibilityRole="button"
            accessibilityLabel={`${c.result.title} ${c.text.slice(0, 80)}. ${when(c.checkedAt)}`}
            onPress={() => {
              open(c);
              router.push("/answer");
            }}
            style={({ pressed }) => ({ flexDirection: "row", gap: 16, paddingVertical: 16, borderBottomWidth: 1, borderBottomColor: HOLD_ON.line, opacity: pressed ? 0.6 : 1 })}
          >
            <View style={{ width: 46, height: 46, borderRadius: 23, backgroundColor: TONES[c.result.verdict].back, alignItems: "center", justifyContent: "center" }}>
              <Icon name={c.result.verdict} size={26} color={TONES[c.result.verdict].text} weight={2.4} />
            </View>
            <View style={{ flex: 1 }}>
              <HoldText size={20} weight="semibold" numberOfLines={2}>
                {c.text}
              </HoldText>
              <HoldText size={18} color={HOLD_ON.quiet}>
                {when(c.checkedAt)}
              </HoldText>
            </View>
          </Pressable>
        ))}
      </View>
      <View style={{ marginTop: 28, gap: 12 }}>
        {sure ? (
          <>
            <HoldButton
              label="Yes, delete them"
              onPress={() => {
                clearHistory();
                setSure(false);
              }}
            />
            <HoldButton label="Keep them" outline onPress={() => setSure(false)} />
          </>
        ) : (
          <HoldButton label="Delete all" outline onPress={() => setSure(true)} />
        )}
      </View>
    </Screen>
  );
}
