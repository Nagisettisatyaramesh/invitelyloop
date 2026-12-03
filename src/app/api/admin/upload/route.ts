import { MAX_UPLOAD, putImage, uploadsReady } from "@/server/files";
import { currentUser } from "@/server/session";

// An admin uploads a card painting for a design: JPEG, PNG or WebP, up to 5 MB.
export async function POST(request: Request) {
  const user = await currentUser();
  if (!user?.isAdmin) return Response.json({ error: "Only admins can upload." }, { status: 403 });
  if (!uploadsReady()) return Response.json({ error: "Photo uploads are not switched on for this site yet." }, { status: 503 });
  const file = (await request.formData().catch(() => null))?.get("file");
  if (!(file instanceof File)) return Response.json({ error: "Choose an image to upload." }, { status: 400 });
  if (file.size > MAX_UPLOAD) return Response.json({ error: "That image is over 5 MB. Export a smaller one." }, { status: 413 });
  const url = await putImage(new Uint8Array(await file.arrayBuffer()));
  if (!url) return Response.json({ error: "Use a JPEG, PNG or WebP image." }, { status: 415 });
  return Response.json({ url });
}
