import crypto from "node:crypto";

const globalForSecrets = globalThis as unknown as {
  __twSessionSecret?: string;
  __twQrSecret?: string;
};

function getRequiredSecret(
  envKey: "SESSION_SECRET" | "QR_SIGNING_SECRET",
  cacheKey: "__twSessionSecret" | "__twQrSecret"
): string {
  const value = process.env[envKey]?.trim();
  const isPlaceholder =
    !value ||
    value.startsWith("replace-with-") ||
    value.length < 24;

  if (!isPlaceholder && value) {
    return value;
  }

  if (process.env.NODE_ENV === "production") {
    throw new Error(
      `${envKey} must be set to a strong secret (at least 24 chars) in production.`
    );
  }

  if (!globalForSecrets[cacheKey]) {
    // Deterministic dev fallback seeded from workspace path + envKey so multi-worker dev keeps consistency
    globalForSecrets[cacheKey] = crypto
      .createHash("sha256")
      .update(`tech-wizard-dev-only:${process.cwd()}:${envKey}`)
      .digest("hex");
  }
  return globalForSecrets[cacheKey]!;
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64, {
    N: 16384,
    r: 8,
    p: 1,
  });
  return `scrypt$${salt}$${derived.toString("hex")}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split("$");
  if (parts.length !== 3 || parts[0] !== "scrypt") {
    return false;
  }
  const [, salt, hexHash] = parts;
  if (!salt || !hexHash) {
    return false;
  }
  const expected = Buffer.from(hexHash, "hex");
  const actual = crypto.scryptSync(password, salt, 64, {
    N: 16384,
    r: 8,
    p: 1,
  });
  if (expected.length !== actual.length) {
    return false;
  }
  return crypto.timingSafeEqual(expected, actual);
}

export function generateOpaqueToken(byteLength = 32): string {
  return crypto.randomBytes(byteLength).toString("base64url");
}

export function sha256Hex(input: string): string {
  return crypto.createHash("sha256").update(input).digest("hex");
}

export function hashSessionToken(rawToken: string): string {
  const secret = getRequiredSecret("SESSION_SECRET", "__twSessionSecret");
  return crypto
    .createHmac("sha256", secret)
    .update(rawToken)
    .digest("hex");
}

export function generateProjectReferenceId(): string {
  const random = crypto.randomBytes(3).toString("hex").toUpperCase();
  return `TW27-PRJ-${random}`;
}

export function generateTicketNumber(visitDate: string): string {
  const dayTag = visitDate.endsWith("21")
    ? "21"
    : visitDate.endsWith("22")
      ? "22"
      : "XX";
  const suffix = crypto.randomBytes(4).toString("hex").toUpperCase();
  return `TW27-D${dayTag}-${suffix}`;
}

export function generateSecureQrBundle(params: {
  ticketNumber: string;
  visitDate: string;
}): {
  qrToken: string;
  qrSignature: string;
  qrPayloadString: string;
} {
  const qrToken = `TW27-${crypto.randomBytes(20).toString("base64url")}`;
  const secret = getRequiredSecret("QR_SIGNING_SECRET", "__twQrSecret");
  const qrSignature = crypto
    .createHmac("sha256", secret)
    .update(`${params.ticketNumber}|${qrToken}|${params.visitDate}`)
    .digest("base64url");

  // Opaque QR payload: contains NO personal details (name, email, college, phone).
  const qrPayloadString = `TW27.${qrToken}.${qrSignature}`;
  return { qrToken, qrSignature, qrPayloadString };
}

export function parseAndVerifyQrPayload(rawScan: string): {
  validFormat: boolean;
  qrToken?: string;
  qrSignature?: string;
} {
  const trimmed = rawScan.trim();
  const parts = trimmed.split(".");
  if (parts.length !== 3 || parts[0] !== "TW27") {
    return { validFormat: false };
  }
  const [, qrToken, qrSignature] = parts;
  if (!qrToken || !qrSignature || qrToken.length < 16 || qrSignature.length < 20) {
    return { validFormat: false };
  }
  return {
    validFormat: true,
    qrToken,
    qrSignature,
  };
}

export function verifyQrSignature(params: {
  ticketNumber: string;
  qrToken: string;
  visitDate: string;
  providedSignature: string;
}): boolean {
  const secret = getRequiredSecret("QR_SIGNING_SECRET", "__twQrSecret");
  const expected = crypto
    .createHmac("sha256", secret)
    .update(`${params.ticketNumber}|${params.qrToken}|${params.visitDate}`)
    .digest("base64url");

  const expectedBuf = Buffer.from(expected);
  const providedBuf = Buffer.from(params.providedSignature);
  if (expectedBuf.length !== providedBuf.length) {
    return false;
  }
  return crypto.timingSafeEqual(expectedBuf, providedBuf);
}

export function signTrackingToken(referenceId: string, token: string): string {
  const secret = getRequiredSecret("SESSION_SECRET", "__twSessionSecret");
  return crypto
    .createHmac("sha256", secret)
    .update(`${referenceId}:${token}`)
    .digest("hex");
}

export function verifyTrackingToken(
  referenceId: string,
  token: string,
  storedHash: string
): boolean {
  const computed = signTrackingToken(referenceId, token);
  const a = Buffer.from(computed, "hex");
  const b = Buffer.from(storedHash, "hex");
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}
