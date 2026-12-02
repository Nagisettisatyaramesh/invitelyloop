// The guest a shared link was made for: ?g=<name>&c=<ceremony keys>, as the studio writes them.
export function guestFromLink(name?: string, ceremonies?: string) {
  const clean = typeof name === "string" ? name.replace(/[\u0000-\u001f]/g, "").trim().slice(0, 100) : "";
  const events = typeof ceremonies === "string" ? ceremonies.split(",").filter(key => /^[\w-]{1,40}$/.test(key)).slice(0, 12) : [];
  return clean || events.length ? { name: clean, token: "", events: events.length ? events : undefined } : null;
}
