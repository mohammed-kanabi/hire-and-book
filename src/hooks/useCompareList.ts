import { useCallback, useEffect, useState } from "react";

const KEY = "silav.compare.v1";
const MAX = 3;

function read(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return [];
    const arr = JSON.parse(raw);
    return Array.isArray(arr) ? arr.filter((x) => typeof x === "string").slice(0, MAX) : [];
  } catch {
    return [];
  }
}

function write(ids: string[]) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(ids));
    window.dispatchEvent(new CustomEvent("silav.compare.changed"));
  } catch {
    // ignore
  }
}

/** localStorage-backed list of up to 3 vendor IDs for the comparison tool. */
export function useCompareList() {
  const [ids, setIds] = useState<string[]>(() => read());

  useEffect(() => {
    const sync = () => setIds(read());
    window.addEventListener("silav.compare.changed", sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener("silav.compare.changed", sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  const toggle = useCallback((id: string) => {
    const cur = read();
    let next: string[];
    if (cur.includes(id)) next = cur.filter((x) => x !== id);
    else if (cur.length >= MAX) next = [...cur.slice(1), id];
    else next = [...cur, id];
    write(next);
    setIds(next);
  }, []);

  const remove = useCallback((id: string) => {
    const next = read().filter((x) => x !== id);
    write(next);
    setIds(next);
  }, []);

  const clear = useCallback(() => {
    write([]);
    setIds([]);
  }, []);

  return { ids, toggle, remove, clear, has: (id: string) => ids.includes(id), max: MAX };
}
