import crypto from "crypto";

export const SESSION_COOKIE_NAME = "valibhoy_session";

export interface SessionCookiePayload {
  token?: string;
  userId: string;
  name?: string;
  role: string;
  authenticatedAt?: string;
}

function getSessionSecret(): string {
  return (
    process.env.SESSION_SECRET?.trim() ||
    process.env.JWT_SECRET?.trim() ||
    `${process.env.BACKEND_API_URL || "https://api.hmyvalibhoycc-dhari.com"}::valibhoy-cc-session-v1`
  );
}

export function signSessionCookie(payload: SessionCookiePayload): string {
  const encoded = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  const sig = crypto
    .createHmac("sha256", getSessionSecret())
    .update(encoded)
    .digest("base64url");
  return `${encoded}.${sig}`;
}

export function verifySessionCookie(rawValue?: string | null): SessionCookiePayload | null {
  if (!rawValue || typeof rawValue !== "string") return null;
  const dotIdx = rawValue.indexOf(".");
  if (dotIdx <= 0) return null;

  const encoded = rawValue.slice(0, dotIdx);
  const sig = rawValue.slice(dotIdx + 1);
  if (!encoded || !sig) return null;

  const expectedSig = crypto
    .createHmac("sha256", getSessionSecret())
    .update(encoded)
    .digest("base64url");

  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }

  try {
    const decoded = Buffer.from(encoded, "base64url").toString("utf8");
    const parsed = JSON.parse(decoded) as SessionCookiePayload;
    return parsed?.userId ? parsed : null;
  } catch {
    return null;
  }
}
