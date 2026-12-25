import type { CheckId, ParsedResource } from "./types";

const IPV4 =
  /^(?:(?:25[0-5]|2[0-4]\d|1?\d?\d)\.){3}(?:25[0-5]|2[0-4]\d|1?\d?\d)$/;

const IPV4_CIDR =
  /^(?:(?:25[0-5]|2[0-4]\d|1?\d?\d)\.){3}(?:25[0-5]|2[0-4]\d|1?\d?\d)\/(?:[0-9]|[12]\d|3[0-2])$/;

function isIPv6Address(value: string): boolean {
  if (!value.includes(":")) return false;
  if (value.includes(".")) return false;
  const halves = value.split("::");
  if (halves.length > 2) return false;
  const parts = value.split(":").filter((part) => part.length > 0);
  if (parts.some((part) => !/^[0-9a-fA-F]{1,4}$/.test(part))) return false;
  if (halves.length === 1) return parts.length === 8;
  return parts.length < 8;
}

function isIPv6Cidr(value: string): boolean {
  const slash = value.lastIndexOf("/");
  if (slash < 0) return false;
  const addr = value.slice(0, slash);
  const len = value.slice(slash + 1);
  if (!/^\d{1,3}$/.test(len)) return false;
  const n = Number(len);
  return n >= 0 && n <= 128 && isIPv6Address(addr);
}

export function parseResource(raw: unknown): ParsedResource {
  if (typeof raw !== "string") {
    throw new Error("Enter an IPv4 or IPv6 address, or a CIDR prefix.");
  }
  const input = raw.trim();
  if (!input || input.length > 80) {
    throw new Error("Enter an IPv4 or IPv6 address, or a CIDR prefix.");
  }
  if (/[\s/?#@]/.test(input.replace(/\/\d{1,3}$/, ""))) {
    throw new Error("Only a bare IP address or CIDR prefix is accepted.");
  }

  if (IPV4.test(input)) {
    return { input, kind: "ipv4", lookup: input, isPrefix: false };
  }
  if (IPV4_CIDR.test(input)) {
    return { input, kind: "ipv4-cidr", lookup: input, isPrefix: true };
  }
  if (isIPv6Address(input)) {
    return { input, kind: "ipv6", lookup: input.toLowerCase(), isPrefix: false };
  }
  if (isIPv6Cidr(input)) {
    return {
      input,
      kind: "ipv6-cidr",
      lookup: input.toLowerCase(),
      isPrefix: true,
    };
  }
  throw new Error("Enter a valid IPv4 or IPv6 address, or a CIDR prefix.");
}

export function normalizeChecks(raw: unknown): CheckId[] {
  const allowed: CheckId[] = ["network", "rpki", "visibility", "holder"];
  if (raw == null || raw === "all") return allowed;
  if (!Array.isArray(raw) || raw.length === 0) return allowed;
  const unique = new Set<CheckId>();
  for (const item of raw) {
    if (typeof item !== "string" || !allowed.includes(item as CheckId)) {
      throw new Error("Unknown check requested.");
    }
    unique.add(item as CheckId);
  }
  return allowed.filter((id) => unique.has(id));
}

export function ripeUrl(
  call: string,
  params: Record<string, string>,
): string {
  const search = new URLSearchParams(params);
  return `https://stat.ripe.net/data/${call}/data.json?${search.toString()}`;
}
