import { MAX_UPLOAD, putImage, uploadsReady } from "@/server/files";
import { currentUser } from "@/server/session";

// A signed-in host adds a photo to their invitation: JPEG, PNG or WebP, up to 5 MB. The studio
// shrinks photos in the browser first, so a phone picture arrives well under that. The type is
// read from the file's own bytes (putImage), never from its name.
export async function POST(request: Request) {
  const user = await currentUser();
  if (!user) return Response.json({ error: "Sign in to add photos." }, { status: 401 });
  if (!uploadsReady()) return Response.json({ error: "Photo uploads are not switched on for this site yet." }, { status: 503 });
  const file = (await request.formData().catch(() => null))?.get("file");
  if (!(file instanceof File)) return Response.json({ error: "Choose a photo to add." }, { status: 400 });
  if (file.size > MAX_UPLOAD) return Response.json({ error: "That photo is over 5 MB. Choose a smaller one." }, { status: 413 });
  const url = await putImage(new Uint8Array(await file.arrayBuffer()));
  if (!url) return Response.json({ error: "Use a JPEG, PNG or WebP photo." }, { status: 415 });
  return Response.json({ url });
}
