import { useState } from "react";
import { Image, View } from "react-native";
import { Asset } from "expo-asset";
import * as ImagePicker from "expo-image-picker";
import { useRouter } from "expo-router";

import { checkMessage } from "@/lib/checker";
import { useHoldOn } from "@/lib/hold-on-state";
import { CheckingPearl, HOLD_ON, HoldButton, HoldText, Icon, Pearl, Screen, usePearlSize } from "@/lib/hold-on-ui";
import { readPicture } from "@/modules/read-picture";

const SAMPLE = require("../assets/sample-picture.png");

/** A long link breaks over two lines in a screenshot. This puts it back together. */
function tidy(text: string): string {
  return text
    .replace(/-\s*\n(?=[a-z0-9-]+\.[a-z]{2,})/gi, "-")
    .replace(/\n\s*\n+/g, "\n")
    .trim()
    .slice(0, 6000);
}

export default function Picture() {
  const router = useRouter();
  const { show } = useHoldOn();
  const pearl = usePearlSize();
  const [uri, setUri] = useState<string | null>(null);
  const [state, setState] = useState<"ask" | "reading" | "failed">("ask");

  const read = async (picture: string) => {
    setUri(picture);
    setState("reading");
    try {
      const text = tidy(await readPicture(picture));
      // A few stray letters are not a message.
      if (text.replace(/[^\p{L}\p{N}]/gu, "").length < 6) throw new Error("No words found");
      show("picture", text, checkMessage(text));
      router.replace("/answer");
    } catch (error) {
      console.warn("The picture was not read:", error);
      setState("failed");
    }
  };
  const choose = async () => {
    const picked = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ["images"], quality: 1 }).catch(() => null);
    const first = picked?.assets?.[0];
    if (first) await read(first.uri);
  };
  const sample = async () => {
    const asset = Asset.fromModule(SAMPLE);
    await asset.downloadAsync().catch(() => undefined);
    await read(asset.localUri ?? asset.uri);
  };

  if (state === "reading")
    return (
      <View style={{ flex: 1, backgroundColor: HOLD_ON.mist, alignItems: "center", justifyContent: "center", padding: 22 }}>
        {uri ? <Image source={{ uri }} accessibilityIgnoresInvertColors style={{ width: 190, height: 190, borderRadius: 28, marginBottom: 34 }} resizeMode="cover" /> : null}
        <CheckingPearl size={120} />
        <HoldText accessibilityLiveRegion="polite" size={26} weight="semibold" style={{ marginTop: 22, textAlign: "center" }}>
          Reading the words
        </HoldText>
      </View>
    );

  if (state === "failed")
    return (
      <Screen
        footer={
          <>
            <HoldButton label="Paste the words" onPress={() => router.replace("/message")} />
            <HoldButton label="Choose another picture" outline onPress={choose} />
          </>
        }
      >
        <View style={{ flex: 1, justifyContent: "center", paddingVertical: 20 }}>
          <HoldText accessibilityRole="header" accessibilityLiveRegion="assertive" size={38} weight="bold">
            I could not read the picture.
          </HoldText>
          <HoldText size={22} style={{ marginTop: 14 }}>
            Copy the words and paste them instead.
          </HoldText>
        </View>
      </Screen>
    );

  return (
    <Screen
      footer={
        <>
          <HoldButton label="Choose a picture" onPress={choose} />
          <HoldButton label="Try a sample picture" outline onPress={sample} />
        </>
      }
    >
      <View style={{ flex: 1, justifyContent: "center", paddingVertical: 20 }}>
        <Pearl size={pearl}>
          <Icon name="picture" size={pearl * 0.36} />
        </Pearl>
        <HoldText accessibilityRole="header" size={38} weight="bold" style={{ marginTop: 28 }}>
          Take a screenshot, then choose it here.
        </HoldText>
        <HoldText size={22} style={{ marginTop: 14 }}>
          The words are read right here. The picture is not sent anywhere.
        </HoldText>
      </View>
    </Screen>
  );
}
