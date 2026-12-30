import { Linking, Platform, Share } from "react-native";

import { linksIn } from "./checker";
import type { Check, Person } from "./hold-on-state";

/** Breaks every link on purpose, so that nobody can tap a trap that was only sent on for a second opinion. */
export function defuse(text: string): string {
  let out = text;
  for (const link of new Set(linksIn(text))) out = out.split(link).join(link.replace(/^https?:\/\//i, "").replace(/\./g, " dot "));
  return out;
}

export function askText(check: Pick<Check, "kind" | "text" | "result">): string {
  const what =
    check.kind === "call"
      ? "Can you help me with this? I got a strange phone call."
      : `Can you look at this with me? I got this message:\n\n"${defuse(check.text.trim()).slice(0, 700)}"`;
  return `${what}\n\nHold On says: ${check.result.title}`;
}

/** Opens the phone's own text message app with everything filled in. The person presses send, not this app. */
export async function askPerson(person: Person | null, text: string): Promise<void> {
  const number = person?.phone.replace(/[^\d+]/g, "");
  if (number) {
    const joint = Platform.OS === "ios" ? "&" : "?";
    try {
      await Linking.openURL(`sms:${number}${joint}body=${encodeURIComponent(text)}`);
      return;
    } catch {
      // No text message app here, so offer every other way to share.
    }
  }
  await Share.share({ message: text }).catch(() => undefined);
}
