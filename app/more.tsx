import { View } from "react-native";
import { useRouter } from "expo-router";

import { useHoldOn } from "@/lib/hold-on-state";
import { Row, Screen } from "@/lib/hold-on-ui";

export default function More() {
  const router = useRouter();
  const { history, person } = useHoldOn();
  const checks = history.length === 0 ? "Nothing here yet" : history.length === 1 ? "1 check" : `${history.length} checks`;
  return (
    <Screen title="More">
      <View style={{ marginTop: 18 }}>
        <Row label="Practice" note="Ten messages. Real or trap?" onPress={() => router.push("/practice")} />
        <Row label="Past checks" note={checks} onPress={() => router.push("/past-checks")} />
        <Row label="My person" note={person ? `${person.name} helps you decide` : "Someone you trust, one tap away"} onPress={() => router.push("/my-person")} />
        <Row label="Settings" note="Country and privacy" onPress={() => router.push("/settings")} last />
      </View>
    </Screen>
  );
}
