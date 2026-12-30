import { useState } from "react";
import { Pressable, TextInput, View } from "react-native";
import { useRouter } from "expo-router";

import { askPerson, askText } from "@/lib/ask";
import { useHoldOn } from "@/lib/hold-on-state";
import { HOLD_FONTS, HOLD_ON, HoldButton, HoldText, Screen, useTextScale } from "@/lib/hold-on-ui";

export default function MyPerson() {
  const router = useRouter();
  const { person, setPerson, current } = useHoldOn();
  const [name, setName] = useState(person?.name ?? "");
  const [phone, setPhone] = useState(person?.phone ?? "");
  const scale = useTextScale(24);
  const ready = name.trim().length > 0;

  const field = {
    minHeight: 68,
    borderRadius: 34,
    borderWidth: 2,
    borderColor: HOLD_ON.ink,
    paddingHorizontal: 24,
    marginTop: 8,
    color: HOLD_ON.ink,
    fontFamily: HOLD_FONTS.semibold,
    fontSize: 24 * scale,
  } as const;
  const save = () => {
    const who = { name: name.trim().slice(0, 40), phone: phone.trim().slice(0, 24) };
    setPerson(who);
    // Coming from an answer, the next thing they want is to ask.
    if (current && router.canGoBack()) void askPerson(who, askText(current));
    if (router.canGoBack()) router.back();
    else router.replace("/");
  };

  return (
    <Screen
      title="Who do you trust?"
      footer={<HoldButton label={current ? `Save and ask ${name.trim() || "them"}` : "Save"} disabled={!ready} onPress={save} />}
    >
      <HoldText size={22} style={{ marginTop: 10 }}>
        A son, a friend, a neighbour. Someone who looks at it calmly with you.
      </HoldText>
      <HoldText weight="bold" style={{ marginTop: 28 }}>
        Name
      </HoldText>
      <TextInput accessibilityLabel="Name" value={name} onChangeText={setName} maxLength={40} autoComplete="off" autoCorrect={false} allowFontScaling={false} returnKeyType="next" style={field} />
      <HoldText weight="bold" style={{ marginTop: 22 }}>
        Phone number
      </HoldText>
      <TextInput accessibilityLabel="Phone number" value={phone} onChangeText={setPhone} maxLength={24} keyboardType="phone-pad" autoComplete="off" allowFontScaling={false} style={field} />
      <HoldText size={18} color={HOLD_ON.quiet} style={{ marginTop: 12 }}>
        Leave the number empty to choose the app each time. Both stay on this phone.
      </HoldText>
      {person ? (
        <View style={{ marginTop: 14 }}>
          <Pressable
            accessibilityRole="button"
            onPress={() => {
              setPerson(null);
              setName("");
              setPhone("");
            }}
            style={{ minHeight: 60, justifyContent: "center" }}
          >
            <HoldText weight="semibold" style={{ textDecorationLine: "underline" }}>
              Remove {person.name}
            </HoldText>
          </Pressable>
        </View>
      ) : null}
    </Screen>
  );
}
