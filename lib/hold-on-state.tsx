import AsyncStorage from "@react-native-async-storage/async-storage";
import { getLocales } from "expo-localization";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type PropsWithChildren } from "react";

import type { CheckResult } from "./checker";
import { REPORT, type Country } from "./help";

export type Kind = "message" | "picture" | "call";
export type Check = { id: string; kind: Kind; text: string; result: CheckResult; checkedAt: string };
export type Person = { name: string; phone: string };

type Current = Check & {
  /** True until the answer has been shown once, so that going back to it does not play it again. */
  fresh: boolean;
};

type HoldOnState = {
  current: Current | null;
  history: Check[];
  person: Person | null;
  country: Country;
  remember: boolean;
  show: (kind: Kind, text: string, result: CheckResult) => void;
  open: (check: Check) => void;
  seen: () => void;
  clearHistory: () => void;
  setPerson: (person: Person | null) => void;
  setCountry: (country: Country) => void;
  setRemember: (on: boolean) => void;
};

const KEYS = { history: "hold-on:past-checks:v2", person: "hold-on:person:v1", settings: "hold-on:settings:v1" } as const;
const MOST = 50;

function countryOfPhone(): Country {
  const region = getLocales()[0]?.regionCode;
  return region && region in REPORT ? (region as Country) : "other";
}

/** Nothing here ever leaves the phone. If the phone cannot save, the app still works until it is closed. */
function save(key: string, value: unknown) {
  const done = value === null ? AsyncStorage.removeItem(key) : AsyncStorage.setItem(key, JSON.stringify(value));
  done.catch(() => undefined);
}

const Context = createContext<HoldOnState | null>(null);

export function HoldOnProvider({ children }: PropsWithChildren) {
  const [current, setCurrent] = useState<Current | null>(null);
  const [history, setHistory] = useState<Check[]>([]);
  const [person, changePerson] = useState<Person | null>(null);
  const [country, changeCountry] = useState<Country>(countryOfPhone);
  const [remember, changeRemember] = useState(true);
  const past = useRef<Check[]>([]);

  useEffect(() => {
    let here = true;
    AsyncStorage.multiGet([KEYS.history, KEYS.person, KEYS.settings])
      .then((rows) => {
        if (!here) return;
        const read = (key: string): unknown => {
          const raw = rows.find(([k]) => k === key)?.[1];
          return raw ? JSON.parse(raw) : null;
        };
        const old = read(KEYS.history);
        if (Array.isArray(old)) {
          // A check made before the phone answered stays on top.
          past.current = [...past.current, ...(old as Check[])].slice(0, MOST);
          setHistory(past.current);
        }
        const who = read(KEYS.person) as Person | null;
        if (who?.name) changePerson(who);
        const set = read(KEYS.settings) as { country?: Country; remember?: boolean } | null;
        if (set?.country && set.country in REPORT) changeCountry(set.country);
        if (typeof set?.remember === "boolean") changeRemember(set.remember);
      })
      .catch(() => undefined);
    return () => {
      here = false;
    };
  }, []);

  const show = useCallback(
    (kind: Kind, text: string, result: CheckResult) => {
      const check: Check = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        kind,
        text,
        result,
        checkedAt: new Date().toISOString(),
      };
      setCurrent({ ...check, fresh: true });
      if (!remember) return;
      past.current = [check, ...past.current].slice(0, MOST);
      setHistory(past.current);
      save(KEYS.history, past.current);
    },
    [remember],
  );
  const open = useCallback((check: Check) => setCurrent({ ...check, fresh: false }), []);
  const seen = useCallback(() => setCurrent((c) => (c?.fresh ? { ...c, fresh: false } : c)), []);
  const clearHistory = useCallback(() => {
    past.current = [];
    setHistory([]);
    save(KEYS.history, null);
  }, []);
  const setPerson = useCallback((who: Person | null) => {
    changePerson(who);
    save(KEYS.person, who);
  }, []);
  const setCountry = useCallback(
    (next: Country) => {
      changeCountry(next);
      save(KEYS.settings, { country: next, remember });
    },
    [remember],
  );
  const setRemember = useCallback(
    (on: boolean) => {
      changeRemember(on);
      save(KEYS.settings, { country, remember: on });
    },
    [country],
  );

  const value = useMemo(
    () => ({ current, history, person, country, remember, show, open, seen, clearHistory, setPerson, setCountry, setRemember }),
    [current, history, person, country, remember, show, open, seen, clearHistory, setPerson, setCountry, setRemember],
  );
  return <Context.Provider value={value}>{children}</Context.Provider>;
}

export function useHoldOn() {
  const state = useContext(Context);
  if (!state) throw new Error("HoldOnProvider is missing");
  return state;
}
