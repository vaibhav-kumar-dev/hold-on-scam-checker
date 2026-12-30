import { useRouter } from "expo-router";
import { useEffect } from "react";

import { checkMessage } from "./checker";
import { useHoldOn } from "./hold-on-state";

/** Our own web page has buttons with sample messages. A click there runs the check in here. */
export function PageAsks() {
  const router = useRouter();
  const { show } = useHoldOn();
  useEffect(() => {
    if (window.parent === window) return;
    const asked = (event: MessageEvent) => {
      if (event.origin !== window.location.origin || event.source !== window.parent) return;
      const text = (event.data as { holdOnTry?: unknown } | null)?.holdOnTry;
      if (typeof text !== "string" || !text.trim()) return;
      if (router.canDismiss()) router.dismissAll();
      show("message", text.slice(0, 6000), checkMessage(text));
      router.push("/answer");
    };
    window.addEventListener("message", asked);
    return () => window.removeEventListener("message", asked);
  }, [router, show]);
  return null;
}
