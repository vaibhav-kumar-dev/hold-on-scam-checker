// Ten cards for the practice game. Every sender and link here is made up.

export type Card = {
  id: string;
  kind: "text" | "email" | "call";
  from: string;
  message: string;
  answer: "trap" | "real";
  why: string;
};

export const CARDS: Card[] = [
  {
    id: "parcel",
    kind: "text",
    from: "+44 7700 900142",
    message:
      "NorthPost: your parcel is on hold. Pay a small fee of £1.45 within 12 hours: northpost-parcel-help.top/pay",
    answer: "trap",
    why: "A tiny fee, a rush, and a website name nobody uses. They want your card number.",
  },
  {
    id: "dentist",
    kind: "text",
    from: "Elm Street Dental",
    message:
      "Reminder: your check-up is on Tuesday 14 March at 10:20. Need another time? Call us on the number on your appointment card.",
    answer: "real",
    why: "No link, no money, no rush. It even sends you to a number you already have.",
  },
  {
    id: "mum",
    kind: "text",
    from: "Unknown number",
    message:
      "Hi mum, I dropped my phone in the sink, this is my new number. Can you pay a bill for me today? I'll give it back on Friday x",
    answer: "trap",
    why: "Call the old number first. Your child will still answer it.",
  },
  {
    id: "code",
    kind: "text",
    from: "Harbour Bank",
    message: "Your code is 481 203. Never share it. Harbour Bank staff will never ask you for it.",
    answer: "real",
    why: "Real, if you asked for it yourself. If you did not, someone has your password. Change it.",
  },
  {
    id: "police",
    kind: "call",
    from: "A man on the phone",
    message:
      "This is Officer Daniels. There is a warrant in your name. Stay on the line, tell nobody, and we can settle it with a payment today.",
    answer: "trap",
    why: "The police do not take payments over the phone, and they do not forbid you to talk.",
  },
  {
    id: "electric",
    kind: "email",
    from: "Brightwater Energy",
    message:
      "Your December bill is ready. The amount is 64.20 and it leaves your account on 3 January as usual. You can see the bill when you log in to the app.",
    answer: "real",
    why: "It asks for nothing. The payment you already know about simply carries on.",
  },
  {
    id: "job",
    kind: "text",
    from: "Recruiter Anna",
    message:
      "Hello! Earn $450 a day from home, only 40 minutes of work. Message our manager on Telegram to start right now.",
    answer: "trap",
    why: "Work that pays this much for so little does not exist. Later they ask you to pay in first.",
  },
  {
    id: "neighbour",
    kind: "text",
    from: "Pat next door",
    message: "I took in a box for you, it's in my hallway. Ring the bell any time before nine.",
    answer: "real",
    why: "You know Pat, and Pat wants nothing from you.",
  },
  {
    id: "support",
    kind: "call",
    from: "Computer support",
    message:
      "We see a virus on your computer. Please install this app so our technician can fix it. It takes five minutes.",
    answer: "trap",
    why: "Nobody can see a virus from outside. The app would hand them your computer.",
  },
  {
    id: "refund",
    kind: "email",
    from: "Tax refund office",
    message:
      "Dear customer, a refund of 312.80 is waiting. It expires today. Confirm your card and PIN at tax-refund-claims.online",
    answer: "trap",
    why: "It does not know your name, it rushes you, and it asks for a PIN.",
  },
];
