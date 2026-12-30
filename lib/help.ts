// "I already did something": what to do now, in order. Checked against the official sites on
// 30 December 2026.

export type Country = "US" | "GB" | "CA" | "AU" | "IN" | "other";

export const REPORT: Record<
  Country,
  { name: string; who: string; phone: string | null; site: string | null; note: string }
> = {
  US: {
    name: "United States",
    who: "Federal Trade Commission",
    phone: "1-877-382-4357",
    site: "https://reportfraud.ftc.gov",
    note: "If they have your Social Security number, also go to IdentityTheft.gov.",
  },
  GB: {
    name: "United Kingdom",
    who: "Report Fraud",
    phone: "0300 123 2040",
    site: "https://www.reportfraud.police.uk",
    note: "In Scotland, call the police on 101.",
  },
  CA: {
    name: "Canada",
    who: "Canadian Anti-Fraud Centre",
    phone: "1-888-495-8501",
    site: "https://antifraudcentre-centreantifraude.ca",
    note: "If you lost money, tell your local police as well.",
  },
  AU: {
    name: "Australia",
    who: "Australian Cyber Security Hotline",
    phone: "1300 292 371",
    site: "https://www.cyber.gov.au",
    note: "The hotline is open day and night.",
  },
  IN: {
    name: "India",
    who: "National cyber crime helpline",
    phone: "1930",
    site: "https://cybercrime.gov.in",
    note: "Call as soon as you can. The first hours matter most.",
  },
  other: {
    name: "Another country",
    who: "Your local police",
    phone: null,
    site: null,
    note: "Ask your bank which office takes fraud reports where you live.",
  },
};

export type Slip = { id: string; title: string; steps: string[] };

export const SLIPS: Slip[] = [
  {
    id: "tapped",
    title: "I tapped the link",
    steps: [
      "Close the page. Tapping alone usually does no harm.",
      "If you typed a password there, change it now, and anywhere else you use it.",
      "If something was downloaded, do not open it. Delete it.",
      "Update your phone tonight.",
    ],
  },
  {
    id: "code",
    title: "I gave a code or password",
    steps: [
      "Change that password now, on the company's own app or website.",
      "Sign out all other devices in the account settings.",
      "Call your bank with the number on your card if it was a bank code.",
      "Turn on two-step sign-in.",
    ],
  },
  {
    id: "money",
    title: "I sent money",
    steps: [
      "Call your bank now with the number on your card. Say you were scammed and ask them to stop the payment.",
      "If it was a gift card, call the card company with the receipt in your hand.",
      "Take screenshots of every message before you delete anything.",
      "Report it. It helps to stop them, and your bank may ask for the report number.",
    ],
  },
  {
    id: "remote",
    title: "I let them into my device",
    steps: [
      "Turn off the wifi and mobile data on that device.",
      "Remove the app they asked you to install.",
      "From another device, change the passwords of your email first, then your bank.",
      "Have someone you trust check the device before you use it for banking again.",
    ],
  },
];
