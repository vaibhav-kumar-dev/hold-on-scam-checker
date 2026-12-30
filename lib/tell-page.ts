import type { Verdict } from "./checker";

/** On a phone there is no page around the app, so there is nobody to tell. */
export function tellPage(_verdict: Verdict | null): void {}
