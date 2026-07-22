import crypto from "crypto";

export interface TokenPayload {
  id: number;
  email: string;
  isAdmin: boolean;
  exp: number;
}

function getSecret(): string {
  const secret = process.env["SESSION_SECRET"];
  if (!secret) throw new Error("SESSION_SECRET not set");
  return secret;
}

export function signToken(payload: Omit<TokenPayload, "exp">): string {
  const data: TokenPayload = {
    ...payload,
    exp: Date.now() + 7 * 24 * 60 * 60 * 1000,
  };
  const encoded = Buffer.from(JSON.stringify(data)).toString("base64url");
  const sig = crypto
    .createHmac("sha256", getSecret())
    .update(encoded)
    .digest("base64url");
  return `${encoded}.${sig}`;
}

export function verifyToken(token: string): TokenPayload {
  const dotIdx = token.lastIndexOf(".");
  if (dotIdx < 0) throw new Error("Invalid token format");
  const encoded = token.slice(0, dotIdx);
  const sig = token.slice(dotIdx + 1);
  const expected = crypto
    .createHmac("sha256", getSecret())
    .update(encoded)
    .digest("base64url");
  if (sig !== expected) throw new Error("Invalid token signature");
  const payload = JSON.parse(
    Buffer.from(encoded, "base64url").toString(),
  ) as TokenPayload;
  if (payload.exp < Date.now()) throw new Error("Token expired");
  return payload;
}
