/* FOUNDRY-BUILT · YouTube to MP3 — Foundry Tools (web surface).
   Honest design note: this is the one class of tool that CANNOT run purely in the browser.
   Fetching YouTube media requires a server (yt-dlp), is blocked by CORS from the browser, and
   is governed by YouTube's Terms of Service + copyright. We ship the UI and a clear, honest
   explanation + the exact self-hosted backend it needs — rather than a fake or sketchy embed. */
(function () {
  "use strict";
  const { el } = RW;
  const app = document.getElementById("app");

  function render() {
    app.replaceChildren(
      el("div.rw-card", null,
        el("label.rw-label", null, "YouTube URL"),
        el("div.rw-row", null,
          el("input", { id: "url", type: "url", placeholder: "https://www.youtube.com/watch?v=…", style: { flex: 1 } }),
          el("button.rw-btn", { onclick: go }, "Get MP3")),
        el("div", { id: "out", style: { marginTop: ".8rem" } })),
      explainer());
    document.getElementById("rw-year").textContent = new Date().getFullYear();
  }

  function go() {
    const url = document.getElementById("url").value.trim();
    const out = document.getElementById("out");
    if (!/youtu\.?be/.test(url)) { out.replaceChildren(el("p.rw-warn", null, "Enter a valid YouTube URL.")); return; }
    out.replaceChildren(el("div.rw-card", { style: { borderColor: "var(--rw-warn)" } },
      el("p", null, el("b.rw-warn", null, "This step needs a backend.")),
      el("p.rw-note", null, "A browser cannot download YouTube audio directly: YouTube blocks cross-origin requests (CORS), the media URLs are signed/obfuscated, and extraction is governed by YouTube's Terms of Service and copyright law. Doing it requires a server running yt-dlp + ffmpeg."),
      el("p.rw-note", null, "Configure your own backend endpoint below to enable it on infrastructure you control and are authorized to use:"),
      el("div.rw-row", null, el("input", { id: "ep", type: "url", placeholder: "https://your-server.example/api/extract", style: { flex: 1 } }),
        el("button.rw-btn.ghost", { onclick: () => tryBackend(url) }, "Use my backend"))));
  }
  async function tryBackend(url) {
    const ep = document.getElementById("ep").value.trim(); const out = document.getElementById("out");
    if (!ep) return;
    try {
      const r = await fetch(ep + "?format=mp3&url=" + encodeURIComponent(url));
      if (!r.ok) throw new Error("HTTP " + r.status);
      const blob = await r.blob(); const a = el("a", { href: URL.createObjectURL(blob), download: "audio.mp3" }); document.body.append(a); a.click(); a.remove();
      out.append(el("p.rw-ok", { style: { marginTop: ".5rem" } }, "✓ Downloaded via your backend."));
    } catch (e) { out.append(el("p.rw-err", { style: { marginTop: ".5rem" } }, "Backend call failed: " + e.message)); }
  }

  function explainer() {
    return el("div.rw-card", null,
      el("h3", { style: { marginTop: 0 } }, "Why this one isn't free-and-instant like our other tools"),
      el("p.rw-note", null, "Almost every Foundry tool runs 100% in your browser at zero cost. Media downloaders are the exception, for three real reasons:"),
      el("ul", { style: { color: "var(--rw-muted)", fontSize: ".9rem", lineHeight: "1.7" } },
        el("li", null, el("b", null, "CORS:"), " browsers forbid reading another site's media without its permission — YouTube doesn't grant it."),
        el("li", null, el("b", null, "Signed URLs:"), " stream URLs are cipher-signed and change constantly; extracting them needs server-side tooling (yt-dlp)."),
        el("li", null, el("b", null, "Terms & copyright:"), " downloading may violate YouTube's ToS and creators' rights — only do it for content you're permitted to.")),
      el("p.rw-note", null, "Self-host: a tiny service (Node/Python) running ", el("b", null, "yt-dlp + ffmpeg"), " behind the endpoint above, with CORS enabled for your domain. Then this page becomes a real client for ", el("i", null, "your"), " authorized backend."));
  }
  render();
})();
