import crypto from "node:crypto";

const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";

export function generateSecret() {
  const bytes = crypto.randomBytes(20);
  let bits = "";
  for (const byte of bytes) bits += byte.toString(2).padStart(8, "0");
  let result = "";
  for (let i = 0; i < bits.length; i += 5) {
    result += ALPHABET[parseInt(bits.slice(i, i + 5).padEnd(5, "0"), 2)];
  }
  return result;
}

function decodeBase32(value) {
  const clean = String(value).replace(/=+$/, "").toUpperCase();
  let bits = "";
  for (const char of clean) {
    const index = ALPHABET.indexOf(char);
    if (index < 0) throw new Error("Invalid TOTP secret");
    bits += index.toString(2).padStart(5, "0");
  }
  const bytes = [];
  for (let i = 0; i + 8 <= bits.length; i += 8) bytes.push(parseInt(bits.slice(i, i + 8), 2));
  return Buffer.from(bytes);
}

export function totpCode(secret, counter = Math.floor(Date.now() / 30000)) {
  const key = decodeBase32(secret);
  const buffer = Buffer.alloc(8);
  buffer.writeBigUInt64BE(BigInt(counter));
  const digest = crypto.createHmac("sha1", key).update(buffer).digest();
  const offset = digest[digest.length - 1] & 0x0f;
  const value = (digest.readUInt32BE(offset) & 0x7fffffff) % 1000000;
  return String(value).padStart(6, "0");
}

export function verifyTotp(secret, code) {
  const normalized = String(code || "").replace(/\s/g, "");
  if (!/^\d{6}$/.test(normalized)) return false;
  try {
    const counter = Math.floor(Date.now() / 30000);
    return [-1, 0, 1].some((offset) => crypto.timingSafeEqual(
      Buffer.from(totpCode(secret, counter + offset)),
      Buffer.from(normalized)
    ));
  } catch {
    return false;
  }
}

export function otpauthUrl(secret, email) {
  const label = encodeURIComponent(`Ayesha Portfolio:${email}`);
  return `otpauth://totp/${label}?secret=${secret}&issuer=Ayesha%20Portfolio&algorithm=SHA1&digits=6&period=30`;
}
