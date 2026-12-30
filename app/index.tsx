import { Pressable, View, useWindowDimensions } from "react-native";
import { useRouter } from "expo-router";

import { BreathingPearl, HoldButton, HoldText, Icon, Pearl, Screen, type IconName } from "@/lib/hold-on-ui";

const CHECKS: { label: string; hint: string; icon: IconName; path: "/message" | "/picture" | "/call" }[] = [
  { label: "Message", hint: "Check a text or an email", icon: "message", path: "/message" },
  { label: "Picture", hint: "Check a screenshot", icon: "picture", path: "/picture" },
  { label: "Call", hint: "Check a phone call", icon: "call", path: "/call" },
];

export default function Home() {
  const router = useRouter();
  const { width, height } = useWindowDimensions();
  // On a short phone the big pearl gives way, so that all three choices stay in sight.
  const big = Math.min(width * 0.62, height * 0.32, 300, Math.max(104, height - 454));
  const small = Math.min((Math.min(width, 600) - 44 - 24) / 3, 104);

  return (
    <Screen
      back={null}
      right={
        <View style={{ flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
          <HoldText size={22} weight="bold">
            Hold On
          </HoldText>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="More"
            onPress={() => router.push("/more")}
            style={({ pressed }) => ({ minHeight: 56, minWidth: 72, alignItems: "flex-end", justifyContent: "center", opacity: pressed ? 0.6 : 1 })}
          >
            <HoldText size={20} weight="semibold">
              More
            </HoldText>
          </Pressable>
        </View>
      }
      footer={<HoldButton label="I already tapped or paid" onPress={() => router.push("/help")} />}
    >
      <View style={{ flexGrow: 1, alignItems: "center", justifyContent: "center", paddingVertical: 12 }}>
        <BreathingPearl size={big} />
        <HoldText accessibilityRole="header" size={34} weight="bold" style={{ marginTop: 26, textAlign: "center" }}>
          What did you get?
        </HoldText>
        <View style={{ marginTop: 26, flexDirection: "row", justifyContent: "center", gap: 12 }}>
          {CHECKS.map((c) => (
            <Pressable
              key={c.label}
              accessibilityRole="button"
              accessibilityLabel={c.label}
              accessibilityHint={c.hint}
              onPress={() => router.push(c.path)}
              style={({ pressed }) => ({ width: small, alignItems: "center", transform: [{ scale: pressed ? 0.95 : 1 }] })}
            >
              <Pearl size={small}>
                <Icon name={c.icon} size={small * 0.36} />
              </Pearl>
              <HoldText size={20} weight="semibold" style={{ marginTop: 8, textAlign: "center" }}>
                {c.label}
              </HoldText>
            </Pressable>
          ))}
        </View>
      </View>
    </Screen>
  );
}
