import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { gzipSync, gunzipSync } from "node:zlib";
import { canonicalJson } from "./canonical";
import { tokenSecret } from "./secrets";

const MAX_GZIP_BYTES = 180_000;
const MAX_JSON_BYTES = 400_000;

export function sha256Hex(input: string): string {
  return createHash("sha256").update(input).digest("hex");
}

export function hmacSign(purpose: string, payload: string): string {
  return createHmac("sha256", tokenSecret())
    .update(`${purpose}:${payload}`)
    .digest("base64url");
}

export function hmacVerify(
  purpose: string,
  payload: string,
  signature: string,
): boolean {
  const expected = hmacSign(purpose, payload);
  const a = Buffer.from(expected);
  const b = Buffer.from(signature);
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}

export function signObject(purpose: string, value: unknown): string {
  const payload = canonicalJson(value);
  return `${Buffer.from(payload).toString("base64url")}.${hmacSign(purpose, payload)}`;
}

export function verifySignedObject<T>(purpose: string, token: string): T {
  const dot = token.lastIndexOf(".");
  if (dot <= 0) throw new Error("Malformed signed token.");
  const encoded = token.slice(0, dot);
  const signature = token.slice(dot + 1);
  let payload: string;
  try {
    payload = Buffer.from(encoded, "base64url").toString("utf8");
  } catch {
    throw new Error("Malformed signed token.");
  }
  if (!hmacVerify(purpose, payload, signature)) {
    throw new Error("Signature check failed.");
  }
  return JSON.parse(payload) as T;
}

export function encodeReceiptParam(value: unknown): string {
  const payload = canonicalJson(value);
  if (Buffer.byteLength(payload) > MAX_JSON_BYTES) {
    throw new Error("Receipt payload is too large.");
  }
  const compressed = gzipSync(Buffer.from(payload), { level: 9 });
  const body = compressed.toString("base64url");
  return `${body}.${hmacSign("receipt", payload)}`;
}

export function decodeReceiptParam<T>(param: string): T {
  const dot = param.lastIndexOf(".");
  if (dot <= 0) throw new Error("Malformed receipt.");
  const body = param.slice(0, dot);
  const signature = param.slice(dot + 1);
  let compressed: Buffer;
  try {
    compressed = Buffer.from(body, "base64url");
  } catch {
    throw new Error("Malformed receipt.");
  }
  if (compressed.length === 0 || compressed.length > MAX_GZIP_BYTES) {
    throw new Error("Receipt payload is out of range.");
  }
  let payload: string;
  try {
    payload = gunzipSync(compressed, { maxOutputLength: MAX_JSON_BYTES }).toString(
      "utf8",
    );
  } catch {
    throw new Error("Receipt payload could not be read.");
  }
  if (!hmacVerify("receipt", payload, signature)) {
    throw new Error("Receipt signature check failed.");
  }
  return JSON.parse(payload) as T;
}

export function receiptIdFor(value: unknown): string {
  return sha256Hex(canonicalJson(value)).slice(0, 16);
}
