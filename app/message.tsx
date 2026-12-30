import { useState } from "react";
import { Pressable, TextInput, View } from "react-native";
import * as Clipboard from "expo-clipboard";
import { useRouter } from "expo-router";

import { checkMessage } from "@/lib/checker";
import { useHoldOn } from "@/lib/hold-on-state";
import { HOLD_FONTS, HOLD_ON, HoldButton, HoldText, Screen, useTextScale } from "@/lib/hold-on-ui";
import { CARDS } from "@/lib/practice";

const EXAMPLES = ["parcel", "mum", "dentist"].flatMap((id) => CARDS.filter((c) => c.id === id));

export default function Message() {
  const router = useRouter();
  const { show } = useHoldOn();
  const [text, setText] = useState("");
  const [note, setNote] = useState("");
  const scale = useTextScale(22);
  const filled = text.trim().length > 0;

  const check = () => {
    const words = text.trim().slice(0, 6000);
    if (!words) return;
    show("message", words, checkMessage(words));
    router.push("/answer");
  };
  const paste = async () => {
    const copied = (await Clipboard.getStringAsync().catch(() => "")).trim();
    setNote(copied ? "" : "Nothing is copied yet. Press long on the message, then choose Copy.");
    if (copied) setText(copied.slice(0, 6000));
  };

  return (
    <Screen
      title="What does it say?"
      footer={
        filled ? (
          <HoldButton label="Check it" onPress={check} />
        ) : (
          <HoldButton label="Paste" onPress={paste} accessibilityHint="Puts in what you copied last" />
        )
      }
    >
      <TextInput
        accessibilityLabel="The message"
        placeholder="Paste or type it here"
        placeholderTextColor={HOLD_ON.quiet}
        value={text}
        onChangeText={(t) => {
          setText(t);
          setNote("");
        }}
        multiline
        maxLength={6000}
        autoCorrect={false}
        spellCheck={false}
        allowFontScaling={false}
        style={{
          marginTop: 18,
          minHeight: 210,
          borderRadius: 28,
          borderWidth: 2,
          borderColor: HOLD_ON.ink,
          paddingHorizontal: 20,
          paddingVertical: 18,
          color: HOLD_ON.ink,
          fontFamily: HOLD_FONTS.regular,
          fontSize: 22 * scale,
          lineHeight: 31 * scale,
          textAlignVertical: "top",
        }}
      />
      {note ? (
        <HoldText accessibilityLiveRegion="polite" style={{ marginTop: 12 }}>
          {note}
        </HoldText>
      ) : null}
      {filled ? (
        <Pressable
          accessibilityRole="button"
          onPress={() => setText("")}
          style={{ minHeight: 56, alignSelf: "flex-start", justifyContent: "center", paddingRight: 24 }}
        >
          <HoldText weight="semibold" style={{ textDecorationLine: "underline" }}>
            Empty the box
          </HoldText>
        </Pressable>
      ) : (
        <View style={{ marginTop: 26 }}>
          <HoldText weight="bold">Nothing at hand? Try one of these</HoldText>
          {EXAMPLES.map((c, i) => (
            <Pressable
              key={c.id}
              accessibilityRole="button"
              accessibilityLabel={`Example. ${c.message}`}
              onPress={() => setText(c.message)}
              style={({ pressed }) => ({
                minHeight: 72,
                justifyContent: "center",
                paddingVertical: 12,
                borderBottomWidth: i < EXAMPLES.length - 1 ? 1 : 0,
                borderBottomColor: HOLD_ON.line,
                opacity: pressed ? 0.6 : 1,
              })}
            >
              <HoldText size={18} color={HOLD_ON.quiet} numberOfLines={2}>
                {c.message}
              </HoldText>
            </Pressable>
          ))}
        </View>
      )}
    </Screen>
  );
}
