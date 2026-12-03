import "server-only";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import { eq } from "drizzle-orm";
import { getDb, schema, usingLibsql } from "./db";

// Uploaded images (admins' card artwork, hosts' photos), served at /files/<name>. Kept in the R2
// bucket on Cloudflare (the UPLOADS binding; emulated locally by wrangler), and in the database
// everywhere else (Vercel, a VPS), so no separate storage service is needed there.
const NAME = /^[A-Za-z0-9]{24}\.(jpg|png|webp)$/;
export const MAX_UPLOAD = 5 * 1024 * 1024;
const TYPES = { jpg: "image/jpeg", png: "image/png", webp: "image/webp" } as const;

// The R2 bucket, when this deployment runs on Cloudflare with one.
function bucket() {
  if (usingLibsql()) return undefined;
  try {
    return getCloudflareContext().env.UPLOADS;
  } catch {
    return undefined;
  }
}

// Whether uploads can be kept: R2 on Cloudflare, or the database on any other host.
export const uploadsReady = () => usingLibsql() || Boolean(bucket());

// The image's real type from its first bytes (never from the name or the browser's word).
export function imageType(bytes: Uint8Array): keyof typeof TYPES | null {
  const at = (i: number, ...b: number[]) => b.every((v, j) => bytes[i + j] === v);
  if (at(0, 0xff, 0xd8, 0xff)) return "jpg";
  if (at(0, 0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a)) return "png";
  if (at(0, 0x52, 0x49, 0x46, 0x46) && at(8, 0x57, 0x45, 0x42, 0x50)) return "webp";
  return null;
}

export async function putImage(bytes: Uint8Array): Promise<string | null> {
  const type = imageType(bytes);
  if (!type || bytes.byteLength > MAX_UPLOAD) return null;
  const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
  const random = crypto.getRandomValues(new Uint8Array(24));
  const name = `${Array.from(random, (b) => alphabet[b % alphabet.length]).join("")}.${type}`;
  const r2 = bucket();
  if (r2) await r2.put(name, bytes, { httpMetadata: { contentType: TYPES[type] } });
  else if (usingLibsql()) await getDb().insert(schema.uploads).values({ name, contentType: TYPES[type], data: Buffer.from(bytes) });
  else return null;
  return `/files/${name}`;
}

export async function getImage(name: string): Promise<{ bytes: Uint8Array; type: string } | null> {
  const match = NAME.exec(name);
  if (!match) return null;
  const type = TYPES[match[1] as keyof typeof TYPES];
  const r2 = bucket();
  if (r2) {
    const object = await r2.get(name);
    return object ? { bytes: new Uint8Array(await object.arrayBuffer()), type } : null;
  }
  if (!usingLibsql()) return null;
  const [row] = await getDb().select({ data: schema.uploads.data }).from(schema.uploads).where(eq(schema.uploads.name, name)).limit(1);
  return row ? { bytes: new Uint8Array(row.data), type } : null;
}
