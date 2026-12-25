export type DeskIdentity = {
  kind: "wallet" | "discord" | "gmail" | "x";
  label: string;
  value: string;
};

const KEY = "pathrivet.identity";

export function readIdentity(): DeskIdentity | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return null;
    return JSON.parse(raw) as DeskIdentity;
  } catch {
    return null;
  }
}

export function writeIdentity(identity: DeskIdentity | null) {
  if (typeof window === "undefined") return;
  if (!identity) window.localStorage.removeItem(KEY);
  else window.localStorage.setItem(KEY, JSON.stringify(identity));
  window.dispatchEvent(new Event("pathrivet-identity"));
}
