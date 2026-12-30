import type { Verdict } from "./checker";

/** When the app runs inside our own web page, the page takes the color of the answer too. */
export function tellPage(verdict: Verdict | null): void {
  if (window.parent === window) return;
  window.parent.postMessage({ holdOn: verdict }, window.location.origin);
}
