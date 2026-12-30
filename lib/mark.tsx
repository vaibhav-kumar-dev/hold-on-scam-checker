import { Text } from "react-native";

import { linksIn } from "./checker";
import { HOLD_FONTS, HoldText, TONES, useTextScale, type Tone } from "./hold-on-ui";

type Piece = { text: string; marked: boolean; link: boolean };

/** Cuts a message into pieces at the edges of its quotes and links. */
export function cut(text: string, quotes: string[]): Piece[] {
  const spans = [
    ...quotes.map((q) => ({ at: text.indexOf(q), length: q.length, marked: true })),
    ...linksIn(text).map((l) => ({ at: text.indexOf(l), length: l.length, marked: false })),
  ].filter((s) => s.at >= 0 && s.length > 0);
  const edges = [...new Set([0, text.length, ...spans.flatMap((s) => [s.at, s.at + s.length])])].sort((a, b) => a - b);
  return edges.slice(0, -1).map((from, i) => {
    const to = edges[i + 1] ?? text.length;
    const inside = spans.filter((s) => from >= s.at && to <= s.at + s.length);
    return { text: text.slice(from, to), marked: inside.some((s) => s.marked), link: inside.some((s) => !s.marked) };
  });
}

/** The message in large type, with a marker drawn over the words that gave it away. */
export function MarkedMessage({ text, quotes, tone, size = 24 }: { text: string; quotes: string[]; tone: Tone; size?: number }) {
  const t = TONES[tone];
  const scale = useTextScale(size);
  return (
    <HoldText size={size} color={t.text} selectable={false}>
      {cut(text, quotes).map((p, i) => (
        <Text
          key={i}
          style={[
            p.link && { fontFamily: HOLD_FONTS.bold, fontSize: (size + 3) * scale },
            p.marked && { fontFamily: HOLD_FONTS.bold, backgroundColor: t.text, color: t.back },
          ]}
        >
          {p.text}
        </Text>
      ))}
    </HoldText>
  );
}
