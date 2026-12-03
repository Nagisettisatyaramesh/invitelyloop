// Shown over a preview link made in the studio (an unpublished invitation's edits carried in
// the link). It cannot be closed or hidden by the page, so a preview link is not a substitute
// for the published invitation: the hosts publish to share the real one.
export function PreviewWatermark() {
  return (
    <>
      <div role="note" aria-label="Preview, not published"
        style={{
          position: "fixed", top: 0, left: 0, right: 0, zIndex: 2147483000, display: "flex", flexWrap: "wrap", justifyContent: "center",
          alignItems: "center", gap: "4px 10px", padding: "8px 14px", background: "rgba(36, 28, 22, .92)", color: "#fff7ea",
          font: "600 13px/1.35 system-ui, sans-serif", textAlign: "center", letterSpacing: ".01em", boxShadow: "0 2px 10px rgba(0,0,0,.25)",
        }}>
        <span style={{ padding: "2px 8px", borderRadius: 4, background: "#c0392b", color: "#fff", letterSpacing: ".12em", fontSize: 11 }}>PREVIEW</span>
        <span>Not published. This is a draft preview, not the final invitation.</span>
      </div>
      <div aria-hidden="true"
        style={{
          position: "fixed", inset: 0, zIndex: 2147482999, pointerEvents: "none",
          backgroundImage: `url("data:image/svg+xml,${encodeURIComponent(
            "<svg xmlns='http://www.w3.org/2000/svg' width='260' height='180'><text x='20' y='110' transform='rotate(-24 130 90)' font-family='system-ui,sans-serif' font-size='34' font-weight='700' letter-spacing='6' fill='rgba(150,30,30,0.14)'>PREVIEW</text></svg>",
          )}")`,
          backgroundRepeat: "repeat",
        }} />
    </>
  );
}
