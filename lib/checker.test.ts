import { describe, expect, test } from "bun:test";
import { checkCall, checkMessage, linkTrouble, linksIn } from "./checker";
import { CARDS } from "./practice";

describe("practice cards agree with the checker", () => {
  for (const c of CARDS.filter((c) => c.kind !== "call"))
    test(`${c.id} is ${c.answer}`, () => {
      const r = checkMessage(c.message);
      if (c.answer === "trap") expect(r.verdict).toBe("trap");
      else expect(r.verdict).toBe("fine");
    });
});

const traps = [
  "URGENT: your account has been suspended. Verify within 24 hours at http://secure-harbour-bank-login.com",
  "Hey dad, my phone broke, can you send me $400 for rent? keep this between us",
  "Congratulations! You have won a new phone. Pay the delivery fee: bit.ly/3xYz",
  "Final notice: unpaid toll. Pay $6.99 now to avoid legal action. tolls-pay-now.icu",
  "Your SIM will be deactivated today. Share the OTP you received to keep your number",
  "Buy 5 gift cards and send me the pictures. Don't tell the others, it is a surprise. Boss",
  "KYC expired. Install this app to update: kyc-update.apk-files.top",
  "Your package could not be delivered. Update address: http://185.22.14.9/post",
];
const fine = [
  "Your table for 4 is booked for Friday at 7. See you then!",
  "Mum, can you pick up milk on the way home?",
  "Your order has shipped. Track it in the app.",
  "Meeting moved to 3 pm. Agenda is in the shared folder.",
  "Your library books are due on Monday. Renew at https://www.citylibrary.org/renew",
  "Happy birthday! Hope you have a lovely day",
  "The verification code for your login is 339201. Do not share it with anyone.",
];
describe("typical messages", () => {
  for (const m of traps) test("trap: " + m.slice(0, 50), () => expect(checkMessage(m).verdict).toBe("trap"));
  for (const m of fine) test("fine: " + m.slice(0, 50), () => expect(checkMessage(m).verdict).toBe("fine"));
});

test("every quote is really in the message", () => {
  for (const m of traps) for (const r of checkMessage(m).reasons) expect(m).toContain(r.quote);
});
test("links are found and judged", () => {
  expect(linksIn("go to harbour.com/pay. Then call.")).toEqual(["harbour.com/pay"]);
  expect(linkTrouble("https://www.harbourbank.com")).toBeNull();
  expect(linkTrouble("harb0ur.com")?.points).toBe(3);
  expect(linkTrouble("https://xn--hrbour-bva.com")?.points).toBe(4);
});
test("empty and very long input are safe", () => {
  expect(checkMessage("").verdict).toBe("fine");
  expect(checkMessage("a ".repeat(200000)).verdict).toBe("fine");
});
test("calls", () => {
  expect(checkCall({}).verdict).toBe("fine");
  expect(checkCall({ authority: true }).verdict).toBe("careful");
  expect(checkCall({ code: true }).verdict).toBe("trap");
  expect(checkCall({ secret: true, authority: true }).verdict).toBe("trap");
});
