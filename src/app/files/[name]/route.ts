import { getImage } from "@/server/files";

// An uploaded image. Names are random and never reused, so browsers may keep them for good.
export async function GET(_request: Request, { params }: { params: Promise<{ name: string }> }) {
  const file = await getImage((await params).name);
  if (!file) return new Response("Not found", { status: 404 });
  return new Response(file.bytes as BodyInit, {
    headers: { "Content-Type": file.type, "Cache-Control": "public, max-age=31536000, immutable", "X-Content-Type-Options": "nosniff" },
  });
}
