// Hold On: the check that runs on the phone itself. No network, no waiting.
// It looks for the tricks that most scam messages share and quotes the words it found.

export type Verdict = "trap" | "careful" | "fine";

export type Reason = {
  /** The exact words from the message, so the app can underline them. */
  quote: string;
  /** One plain sentence that says why this is a warning sign. */
  why: string;
};

export type CheckResult = {
  verdict: Verdict;
  title: string;
  line: string;
  reasons: Reason[];
  steps: string[];
  checkedBy: "phone" | "phone and AI";
};

type Rule = { points: number; why: string; find: RegExp[] };

const RULES: Rule[] = [
  {
    points: 4,
    why: "Nobody honest asks for a code, a PIN or a password.",
    find: [
      /\b(?:send|give|tell|share|reply with|confirm|enter|read (?:me|us)|forward)\b[^.!?\n]{0,40}\b(?:code|otp|pin|password|passcode|cvv|security number)\b/i,
      /\b(?:one[- ]time|verification|security|login) (?:code|password)\b[^.!?\n]{0,30}\b(?:reply|send|share|tell|give)\b/i,
    ],
  },
  {
    points: 4,
    why: "Real companies never want to be paid with gift cards or crypto.",
    find: [/\b(?:gift ?cards?|voucher codes?|bitcoin|crypto(?:currency)?|usdt|ethereum)\b/i],
  },
  {
    points: 4,
    why: "This gives a stranger control of your phone or computer.",
    find: [
      /\b(?:any ?desk|team ?viewer|quick ?support|rust ?desk|remote (?:access|support|control))\b/i,
      /\b(?:share|sharing) your screen\b/i,
      /\binstall (?:this|the|our) (?:app|apk|software)\b/i,
    ],
  },
  {
    points: 4,
    why: "A 'family member' with a new number who needs money is one of the most common tricks.",
    find: [
      /\b(?:hi|hey|hello) (?:mum|mom|dad|grandma|grandpa|papa|mummy)\b/i,
      /\b(?:lost|dropped|broke|broken)\b[^.!?\n]{0,20}\bphone\b/i,
      /\b(?:this is my|here is my|my) new number\b/i,
    ],
  },
  {
    points: 2,
    why: "It asks you for money.",
    find: [
      /\b(?:can|could|will) you (?:please )?(?:pay|send|lend|transfer|wire)\b[^.!?\n]{0,40}(?:\b(?:bill|money|rent|invoice|cash|payment)\b|[$£€₹]\s?\d)/i,
      /\b(?:send|transfer|wire) (?:me |us )?[$£€₹]\s?\d/i,
    ],
  },
  {
    points: 3,
    why: "Asking you to keep it secret means they fear someone would stop you.",
    find: [
      /\b(?:don'?t|do not) (?:tell|inform|speak to|discuss (?:this )?with)\b[^.!?\n]{0,30}/i,
      /\bkeep (?:this|it) (?:a )?(?:secret|between us|confidential)\b/i,
      /\b(?:don'?t|do not) hang up\b/i,
      /\bstay on the (?:line|phone|call)\b/i,
    ],
  },
  {
    points: 3,
    why: "A small fee is the bait. The card details are what they are after.",
    find: [
      /\b(?:small|processing|customs|redelivery|re-delivery|release|handling|unpaid) (?:fee|charge|duty|toll|postage)\b/i,
      /\bpay (?:just |only )?[$£€₹]\s?\d{1,2}(?:\.\d{2})?\b/i,
    ],
  },
  {
    points: 3,
    why: "Prizes and refunds you never asked for do not exist.",
    find: [
      /\b(?:you(?:'ve| have)? won|you are (?:the|a|our) (?:lucky )?winner|lottery|lucky draw|unclaimed (?:prize|funds|refund))\b/i,
      /\b(?:refund|rebate|cashback) of [$£€₹]?\s?\d/i,
      /\bearn [$£€₹]\s?\d[\d,]*[^.!?\n]{0,20}\b(?:a day|per day|daily|a week|from home)\b/i,
    ],
  },
  {
    points: 3,
    why: "Threats of arrest or court are meant to scare you out of thinking.",
    find: [
      /\b(?:arrest(?:ed)?|warrant|digital arrest|legal action|court case|prosecuted|police case)\b/i,
    ],
  },
  {
    points: 2,
    why: "It rushes you, so that you act before you think.",
    find: [
      /\b(?:immediately|urgent(?:ly)?|right now|act now|final (?:notice|reminder|warning)|last (?:chance|warning)|expires? (?:today|tonight|soon))\b/i,
      /\bwithin (?:the next )?\d{1,2} (?:minutes|hours|hrs)\b/i,
      /\b(?:before (?:midnight|\d{1,2} ?(?:am|pm))|today only)\b/i,
    ],
  },
  {
    points: 2,
    why: "It says your account or parcel is in trouble. That is how most fake messages start.",
    find: [
      /\b(?:account|card|sim|number|profile|wallet|kyc)\b[^.!?\n]{0,30}\b(?:suspend(?:ed)?|locked?|block(?:ed)?|restricted|deactivat(?:ed|ion)|closed|limited|expired?)\b/i,
      /\b(?:unusual|suspicious|unauthori[sz]ed) (?:activity|login|sign[- ]?in|transaction|payment)\b/i,
      /\b(?:parcel|package|delivery)\b[^.!?\n]{0,40}\b(?:held|on hold|could not be delivered|failed|returned|waiting)\b/i,
    ],
  },
  {
    points: 1,
    why: "It does not know your name.",
    find: [/\bdear (?:customer|user|member|client|sir(?:\/madam)?|account holder|friend)\b/i],
  },
  {
    points: 1,
    why: "It wants to move you to another app, where nobody else is watching.",
    find: [
      /\b(?:message|contact|text|add|write to) (?:me|us|my manager|our manager)\b[^.!?\n]{0,25}\b(?:whatsapp|telegram|signal)\b/i,
    ],
  },
];

const LINK =
  /\b(?:https?:\/\/)?(?:[a-z0-9-]+\.)+[a-z]{2,}(?::\d+)?(?:\/[^\s<>"')]*)?|\bhttps?:\/\/\d{1,3}(?:\.\d{1,3}){3}[^\s]*/gi;

const SHORT = [
  "bit.ly", "tinyurl.com", "t.co", "goo.gl", "is.gd", "ow.ly", "cutt.ly", "rb.gy", "shorturl.at",
  "tiny.cc", "s.id",
];
const ODD_ENDINGS = [
  "top", "xyz", "icu", "click", "live", "buzz", "shop", "site", "online", "info", "vip", "cc",
  "link", "win", "loan", "rest", "cfd", "sbs", "life", "support",
];

/** Looks at where a link really goes. Returns null when nothing is odd about it. */
export function linkTrouble(link: string): { points: number; why: string } | null {
  const bare = link.replace(/^https?:\/\//i, "").replace(/[.,;:!?)]+$/, "");
  const host = (bare.split(/[/?#:]/)[0] ?? "").toLowerCase();
  const parts = host.split(".");
  const ending = parts[parts.length - 1] ?? "";
  const name = parts.slice(0, -1).join(".");

  if (/^\d{1,3}(\.\d{1,3}){3}$/.test(host))
    return { points: 4, why: "The link goes to a bare number instead of a website name." };
  if (host.includes("xn--"))
    return { points: 4, why: "The link uses look-alike letters to copy another website." };
  if (SHORT.includes(host))
    return { points: 2, why: "The link is shortened, so you cannot see where it goes." };
  if (/[a-z]\d[a-z]/.test(name) || /\d+[a-z]+\d+/.test(name))
    return { points: 3, why: "The link swaps letters for numbers to look like a real name." };
  if ((name.match(/-/g) ?? []).length >= 2)
    return { points: 3, why: "Real companies do not use long website names with many dashes." };
  if (ODD_ENDINGS.includes(ending))
    return { points: 3, why: `Banks and delivery firms do not use websites that end in .${ending}.` };
  if (/^http:\/\//i.test(link))
    return { points: 1, why: "The link is not protected. Real shops and banks use https." };
  return null;
}

export function linksIn(text: string): string[] {
  return (text.match(LINK) ?? [])
    .map((l) => l.replace(/[.,;:!?)]+$/, ""))
    .filter((l) => /\.[a-z]{2,}/i.test(l) || /\d+\.\d+\.\d+\.\d+/.test(l));
}

export const WORDS: Record<Verdict, { title: string; line: string; steps: string[] }> = {
  trap: {
    title: "Do not tap. This is a trap.",
    line: "It uses tricks that real companies do not use.",
    steps: [
      "Do not tap the link and do not answer.",
      "Delete the message or block the number.",
      "Worried it could be true? Call the company with the number on your card or bill.",
    ],
  },
  careful: {
    title: "Be careful with this one.",
    line: "Some of it does not add up.",
    steps: [
      "Do not pay and do not type anything in yet.",
      "Open the company's own app, or call the number you already have.",
      "Ask someone you trust to look at it with you.",
    ],
  },
  fine: {
    title: "Nothing strange found.",
    line: "None of the usual tricks are in it.",
    steps: [
      "If you did not expect it, still check with the sender in another way.",
      "Never share codes or passwords, whoever asks.",
    ],
  },
};

const MAX = 6000;

export function checkMessage(message: string): CheckResult {
  const text = message.slice(0, MAX);
  let points = 0;
  const reasons: (Reason & { points: number })[] = [];

  for (const link of new Set(linksIn(text))) {
    const trouble = linkTrouble(link);
    if (!trouble) continue;
    points += trouble.points;
    reasons.push({ quote: link, why: trouble.why, points: trouble.points });
  }
  for (const rule of RULES) {
    for (const pattern of rule.find) {
      const hit = pattern.exec(text);
      if (!hit) continue;
      points += rule.points;
      reasons.push({ quote: hit[0].trim(), why: rule.why, points: rule.points });
      break;
    }
  }

  const verdict: Verdict = points >= 5 ? "trap" : points >= 2 ? "careful" : "fine";
  const words = WORDS[verdict];
  return {
    verdict,
    title: words.title,
    line: words.line,
    steps: words.steps,
    checkedBy: "phone",
    reasons: reasons
      .sort((a, b) => b.points - a.points)
      .slice(0, 5)
      .map(({ quote, why }) => ({ quote, why })),
  };
}

// ---------------------------------------------------------------------------
// "Someone called me": five questions, answered with yes or no.

export const CALL_QUESTIONS = [
  {
    id: "money",
    ask: "Did they want money, gift cards or a transfer?",
    points: 5,
    why: "Nobody honest asks for money on a call you did not expect.",
  },
  {
    id: "code",
    ask: "Did they want a code, a PIN or a password?",
    points: 5,
    why: "A code opens your account. Your bank never needs you to read it out.",
  },
  {
    id: "remote",
    ask: "Did they want you to install something or share your screen?",
    points: 5,
    why: "That gives a stranger control of your phone or computer.",
  },
  {
    id: "secret",
    ask: "Did they say to stay on the line or tell nobody?",
    points: 4,
    why: "They fear that someone near you would see through it.",
  },
  {
    id: "authority",
    ask: "Did they say they were the bank, the police or a big company?",
    points: 2,
    why: "Anyone can say that, and the number on the screen can be faked.",
  },
] as const;

export type CallAnswers = Partial<Record<(typeof CALL_QUESTIONS)[number]["id"], boolean>>;

export function checkCall(answers: CallAnswers): CheckResult {
  const yes = CALL_QUESTIONS.filter((q) => answers[q.id]);
  const points = yes.reduce((s, q) => s + q.points, 0);
  const verdict: Verdict = points >= 5 ? "trap" : points >= 2 ? "careful" : "fine";
  return {
    verdict,
    title:
      verdict === "trap"
        ? "Hang up. This is a trap."
        : verdict === "careful"
          ? "Do not trust this call yet."
          : "Nothing strange so far.",
    line:
      verdict === "trap"
        ? "You can hang up in the middle of a sentence. That is not rude."
        : verdict === "careful"
          ? "Hang up and call them back yourself."
          : "If they call again and want something from you, check once more.",
    reasons: yes.map((q) => ({ quote: q.ask, why: q.why })),
    steps:
      verdict === "fine"
        ? ["Do not give your address, birthday or bank name to callers you do not know."]
        : [
            "Hang up now.",
            "Wait a minute, then call the number on your card or on an old letter.",
            "Tell someone you trust what happened.",
          ],
    checkedBy: "phone",
  };
}
