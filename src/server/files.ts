import "server-only";
import { getCloudflareContext } from "@opennextjs/cloudflare";

// Uploaded images (admins' card artwork), kept in the R2 bucket (the UPLOADS binding; emulated
// locally by wrangler) and served at /files/<name>.
const NAME = /^[A-Za-z0-9]{24}\.(jpg|png|webp)$/;
export const MAX_UPLOAD = 5 * 1024 * 1024;
const TYPES = { jpg: "image/jpeg", png: "image/png", webp: "image/webp" } as const;

const bucket = () => getCloudflareContext().env.UPLOADS;

// Whether this deployment has photo storage (R2). A test site can run without it.
export const uploadsReady = () => Boolean(bucket());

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
  await bucket().put(name, bytes, { httpMetadata: { contentType: TYPES[type] } });
  return `/files/${name}`;
}

export async function getImage(name: string): Promise<{ bytes: Uint8Array; type: string } | null> {
  const match = NAME.exec(name);
  if (!match || !uploadsReady()) return null;
  const object = await bucket().get(name);
  return object ? { bytes: new Uint8Array(await object.arrayBuffer()), type: TYPES[match[1] as keyof typeof TYPES] } : null;
}
