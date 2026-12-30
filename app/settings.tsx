import { Pressable, View } from "react-native";

import { REPORT, type Country } from "@/lib/help";
import { useHoldOn } from "@/lib/hold-on-state";
import { HOLD_ON, HoldText, Icon, Screen } from "@/lib/hold-on-ui";

const ORDER: Country[] = ["US", "GB", "CA", "AU", "IN", "other"];

function Choice({ label, on, role, onPress, note }: { label: string; on: boolean; role: "radio" | "switch"; onPress: () => void; note?: string }) {
  return (
    <Pressable
      accessibilityRole={role}
      accessibilityState={{ checked: on }}
      accessibilityLabel={note ? `${label}. ${note}` : label}
      onPress={onPress}
      style={({ pressed }) => ({ minHeight: 64, flexDirection: "row", alignItems: "center", gap: 16, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: HOLD_ON.line, opacity: pressed ? 0.6 : 1 })}
    >
      <View style={{ flex: 1 }}>
        <HoldText size={22} weight={on ? "bold" : "regular"}>
          {label}
        </HoldText>
        {note ? (
          <HoldText size={18} color={HOLD_ON.quiet}>
            {note}
          </HoldText>
        ) : null}
      </View>
      <View style={{ width: 40, height: 40, borderRadius: 20, borderWidth: 2, borderColor: HOLD_ON.ink, backgroundColor: on ? HOLD_ON.ink : "transparent", alignItems: "center", justifyContent: "center" }}>
        {on ? <Icon name="fine" size={24} color={HOLD_ON.white} weight={2.6} /> : null}
      </View>
    </Pressable>
  );
}

export default function Settings() {
  const { country, setCountry, remember, setRemember } = useHoldOn();
  return (
    <Screen title="Settings">
      <HoldText accessibilityRole="header" size={24} weight="bold" style={{ marginTop: 24 }}>
        Where do you live?
      </HoldText>
      <HoldText size={18} color={HOLD_ON.quiet}>
        So that the right number is there when you need it.
      </HoldText>
      <View accessibilityRole="radiogroup" style={{ marginTop: 6 }}>
        {ORDER.map((c) => (
          <Choice key={c} role="radio" label={REPORT[c].name} on={c === country} onPress={() => setCountry(c)} />
        ))}
      </View>

      <HoldText accessibilityRole="header" size={24} weight="bold" style={{ marginTop: 36 }}>
        Privacy
      </HoldText>
      <Choice role="switch" label="Remember past checks" note="On this phone only" on={remember} onPress={() => setRemember(!remember)} />
      <HoldText size={20} style={{ marginTop: 18 }}>
        Everything is checked on this phone, even without internet. There is no account, and nothing you check is sent to us or to anyone else.
      </HoldText>

      <HoldText accessibilityRole="header" size={24} weight="bold" style={{ marginTop: 36 }}>
        It can be wrong
      </HoldText>
      <HoldText size={20} style={{ marginTop: 6 }}>
        Hold On knows the usual tricks, not every trick. When in doubt, call the company yourself, with the number on your card.
      </HoldText>
    </Screen>
  );
}
