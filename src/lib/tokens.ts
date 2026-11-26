import crypto from "node:crypto";

function getTokenSecret(): string {
  const secret = process.env.SESSION_SECRET?.trim();
  if (secret && !secret.startsWith("replace-with-") && secret.length >= 24) {
    return secret;
  }
  if (process.env.NODE_ENV === "production") {
    throw new Error("SESSION_SECRET must be set in production.");
  }
  return crypto
    .createHash("sha256")
    .update(`tech-wizard-dev-only:${process.cwd()}:SESSION_SECRET`)
    .digest("hex");
}

export function signParticipantDraftToken(participantId: string): string {
  const exp = Date.now() + 2 * 60 * 60 * 1000; // 2 hours
  const payload = `${participantId}.${exp}`;
  const sig = crypto
    .createHmac("sha256", getTokenSecret())
    .update(`draft:${payload}`)
    .digest("base64url");
  return `${payload}.${sig}`;
}

export function verifyParticipantDraftToken(
  token: string,
  expectedParticipantId: string
): boolean {
  const parts = token.split(".");
  if (parts.length !== 3) return false;
  const [participantId, expStr, providedSig] = parts;
  if (participantId !== expectedParticipantId) return false;
  const exp = Number(expStr);
  if (!Number.isFinite(exp) || exp < Date.now()) return false;

  const expectedSig = crypto
    .createHmac("sha256", getTokenSecret())
    .update(`draft:${participantId}.${expStr}`)
    .digest("base64url");

  const a = Buffer.from(expectedSig);
  const b = Buffer.from(providedSig || "");
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

export function signTicketAccessToken(ticketNumber: string): string {
  const sig = crypto
    .createHmac("sha256", getTokenSecret())
    .update(`ticket-view:${ticketNumber}`)
    .digest("base64url");
  return sig;
}

export function verifyTicketAccessToken(
  ticketNumber: string,
  providedToken: string
): boolean {
  const expected = signTicketAccessToken(ticketNumber);
  const a = Buffer.from(expected);
  const b = Buffer.from(providedToken || "");
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}
