"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  AVATAR_COLORS,
  BioLinkItem,
  buildStandaloneHtml,
  completeness,
  decodeShare,
  emptyProfile,
  encodeShare,
  getIcon,
  getTheme,
  ICONS,
  initialsOf,
  newId,
  normalizeUrl,
  Profile,
  QUICK_ADD,
  SAMPLE_PROFILE,
  THEMES,
  validateUrl,
} from "../lib/biolink";

const STORAGE_KEY = "biolink-studio-v1";

function loadInitial(): Profile {
  if (typeof window === "undefined") return emptyProfile();
  try {
    const shared = new URLSearchParams(window.location.search).get("p");
    if (shared) {
      const decoded = decodeShare(shared);
      if (decoded) return decoded;
    }
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved) as Profile;
      if (parsed && Array.isArray(parsed.links)) return { ...emptyProfile(), ...parsed };
    }
  } catch {
    /* fall through to empty profile */
  }
  return emptyProfile();
}

function download(filename: string, text: string, mime: string) {
  const blob = new Blob([text], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export default function Home() {
  const [profile, setProfile] = useState<Profile>(emptyProfile);
  const [loaded, setLoaded] = useState(false);
  const [copied, setCopied] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [importError, setImportError] = useState<string | null>(null);
  const [quickHandle, setQuickHandle] = useState<Record<string, string>>({});
  const fileRef = useRef<HTMLInputElement>(null);
  const importRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setProfile(loadInitial());
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (!loaded) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
    } catch {
      /* storage full (large avatar) — preview still works */
    }
  }, [profile, loaded]);

  const theme = getTheme(profile.themeId);
  const comp = useMemo(() => completeness(profile), [profile]);
  const enabledLinks = profile.links.filter((l) => l.enabled);
  const invalidCount = profile.links.filter((l) => l.enabled && validateUrl(l.url)).length;

  function flash(key: string, message?: string) {
    setCopied(key);
    if (message) setNotice(message);
    window.setTimeout(() => {
      setCopied(null);
      setNotice(null);
    }, 2600);
  }

  function copyText(key: string, text: string, message?: string) {
    navigator.clipboard.writeText(text).then(
      () => flash(key, message),
      () => flash(key, "Copy didn't work — select the text manually.")
    );
  }

  function update(patch: Partial<Profile>) {
    setProfile((p) => ({ ...p, ...patch }));
  }

  function updateLink(id: string, patch: Partial<BioLinkItem>) {
    setProfile((p) => ({
      ...p,
      links: p.links.map((l) => (l.id === id ? { ...l, ...patch } : l)),
    }));
  }

  function moveLink(id: string, dir: -1 | 1) {
    setProfile((p) => {
      const idx = p.links.findIndex((l) => l.id === id);
      const to = idx + dir;
      if (idx < 0 || to < 0 || to >= p.links.length) return p;
      const links = [...p.links];
      const [item] = links.splice(idx, 1);
      links.splice(to, 0, item);
      return { ...p, links };
    });
  }

  function addLink(title: string, url: string, icon: string) {
    setProfile((p) => ({
      ...p,
      links: [...p.links, { id: newId(), title, url, icon, enabled: true }],
    }));
  }

  function quickAdd(q: (typeof QUICK_ADD)[number]) {
    const handle = (quickHandle[q.label] || "").trim();
    const url = q.urlPrefix === "mailto:"
      ? `mailto:${handle}`
      : q.urlPrefix + handle;
    if (!handle) {
      setNotice(`Type your ${q.label} name first.`);
      window.setTimeout(() => setNotice(null), 2600);
      return;
    }
    addLink(q.title, url, q.icon);
    setQuickHandle((h) => ({ ...h, [q.label]: "" }));
  }

  function onAvatarFile(file: File | undefined) {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setNotice("Please choose an image file (JPG or PNG).");
      window.setTimeout(() => setNotice(null), 2600);
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const size = 256;
        const canvas = document.createElement("canvas");
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext("2d");
        if (!ctx) return;
        const side = Math.min(img.width, img.height);
        ctx.drawImage(img, (img.width - side) / 2, (img.height - side) / 2, side, side, 0, 0, size, size);
        update({ avatarDataUrl: canvas.toDataURL("image/jpeg", 0.85) });
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  }

  function exportHtml() {
    if (enabledLinks.length === 0) {
      setNotice("Add at least one enabled link before exporting.");
      window.setTimeout(() => setNotice(null), 2600);
      return;
    }
    const name = (profile.name || "my-links").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    download(`${name}-links.html`, buildStandaloneHtml(profile), "text/html");
    flash("export", "Your standalone page downloaded — open it anywhere, no hosting needed.");
  }

  function shareLink(): string {
    if (typeof window === "undefined") return "";
    const base = window.location.origin + window.location.pathname;
    return `${base}?p=${encodeShare(profile)}`;
  }

  function importJson(file: File | undefined) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as Partial<Profile>;
        if (!parsed || typeof parsed !== "object" || !Array.isArray(parsed.links)) {
          throw new Error("bad file");
        }
        const decoded = decodeShare(encodeShare({ ...emptyProfile(), ...parsed, links: parsed.links }));
        if (!decoded) throw new Error("bad file");
        setProfile(decoded);
        setImportError(null);
        flash("import", "Backup imported.");
      } catch {
        setImportError("That file isn't a BioLink Studio backup (.json).");
      }
    };
    reader.readAsText(file);
  }

  const avatarPreview = profile.avatarDataUrl ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={profile.avatarDataUrl} alt="Profile photo" className="h-24 w-24 rounded-full object-cover ring-4" style={{ ["--tw-ring-color" as string]: theme.accent }} />
  ) : (
    <div className="flex h-24 w-24 items-center justify-center rounded-full text-3xl font-bold text-white ring-4" style={{ background: profile.avatarColor, ["--tw-ring-color" as string]: theme.accent }}>
      {initialsOf(profile.name || "?")}
    </div>
  );

  return (
    <main className="min-h-screen">
      {/* Header */}
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-6">
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
              BioLink <span className="text-indigo-600">Studio</span>
            </h1>
            <p className="text-sm text-slate-500">Build your link-in-bio page — free, no sign-up, nothing uploaded.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button onClick={() => setProfile(SAMPLE_PROFILE)} className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50">
              Load sample
            </button>
            <button
              onClick={() => { setProfile(emptyProfile()); flash("reset", "Started fresh."); }}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Start over
            </button>
            <button onClick={exportHtml} className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700">
              ⬇ Download my page (.html)
            </button>
          </div>
        </div>
      </header>

      {notice && (
        <div className="mx-auto mt-4 max-w-7xl px-4 sm:px-6">
          <div className="rounded-lg border border-indigo-200 bg-indigo-50 px-4 py-3 text-sm font-medium text-indigo-800">{notice}</div>
        </div>
      )}

      <div className="mx-auto grid max-w-7xl gap-6 px-4 py-6 sm:px-6 lg:grid-cols-[1fr_380px]">
        {/* Editor column */}
        <div className="space-y-6">
          {/* Completeness */}
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-base font-bold text-slate-900">Your page is {comp.score}% ready</h2>
              <span className="text-sm font-semibold text-slate-500">{enabledLinks.length} link{enabledLinks.length === 1 ? "" : "s"} · {profile.links.length} total</span>
            </div>
            <div className="mt-3 h-3 overflow-hidden rounded-full bg-slate-100">
              <div className="h-full rounded-full bg-indigo-600 transition-all" style={{ width: `${comp.score}%` }} />
            </div>
            {comp.missing.length > 0 ? (
              <p className="mt-2 text-sm text-slate-500">Next: {comp.missing[0]}.</p>
            ) : (
              <p className="mt-2 text-sm font-medium text-emerald-700">Looking great — export it or share the link below.</p>
            )}
            {invalidCount > 0 && (
              <p className="mt-1 text-sm font-medium text-amber-700">{invalidCount} enabled link{invalidCount === 1 ? " has" : "s have"} a problem — check the red hint under it.</p>
            )}
          </section>

          {/* Profile */}
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="text-base font-bold text-slate-900">1 · Your profile</h2>
            <div className="mt-4 flex flex-wrap items-start gap-5">
              <div className="flex flex-col items-center gap-2">
                {avatarPreview}
                <div className="flex gap-2">
                  <button onClick={() => fileRef.current?.click()} className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50">
                    Upload photo
                  </button>
                  {profile.avatarDataUrl && (
                    <button onClick={() => update({ avatarDataUrl: "" })} className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50">
                      Remove
                    </button>
                  )}
                </div>
                <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={(e) => onAvatarFile(e.target.files?.[0])} />
                {!profile.avatarDataUrl && (
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs text-slate-500">Initials colour:</span>
                    {AVATAR_COLORS.map((c) => (
                      <button key={c} aria-label={`Avatar colour ${c}`} onClick={() => update({ avatarColor: c })} className={`h-5 w-5 rounded-full border-2 ${profile.avatarColor === c ? "border-slate-900" : "border-transparent"}`} style={{ background: c }} />
                    ))}
                  </div>
                )}
              </div>
              <div className="min-w-[240px] flex-1 space-y-3">
                <label className="block">
                  <span className="text-sm font-semibold text-slate-700">Display name</span>
                  <input value={profile.name} onChange={(e) => update({ name: e.target.value })} placeholder="e.g. Dilawar Ayaz" maxLength={40} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100" />
                </label>
                <label className="block">
                  <span className="text-sm font-semibold text-slate-700">@handle</span>
                  <input value={profile.handle} onChange={(e) => update({ handle: e.target.value })} placeholder="@yourname" maxLength={30} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100" />
                </label>
                <label className="block">
                  <span className="text-sm font-semibold text-slate-700">Bio</span>
                  <textarea value={profile.bio} onChange={(e) => update({ bio: e.target.value })} placeholder="One or two lines about you…" rows={3} maxLength={160} className="mt-1 w-full resize-none rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100" />
                  <span className="text-xs text-slate-400">{profile.bio.length}/160</span>
                </label>
              </div>
            </div>
          </section>

          {/* Links */}
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-base font-bold text-slate-900">2 · Your links</h2>
              <button onClick={() => addLink("", "", "link")} className="rounded-lg bg-slate-900 px-3 py-2 text-sm font-semibold text-white hover:bg-slate-700">
                + Add a link
              </button>
            </div>

            {/* Quick add */}
            <div className="mt-4">
              <p className="text-sm font-semibold text-slate-700">Quick add — type your username, click to add:</p>
              <div className="mt-2 grid gap-2 sm:grid-cols-2">
                {QUICK_ADD.map((q) => (
                  <div key={q.label} className="flex items-center gap-2 rounded-lg border border-slate-200 px-2 py-1.5">
                    <span className="w-20 shrink-0 truncate text-xs font-semibold text-slate-600">{q.label}</span>
                    <span className="shrink-0 text-xs text-slate-400">{q.urlPrefix.replace("https://", "")}</span>
                    <input
                      value={quickHandle[q.label] || ""}
                      onChange={(e) => setQuickHandle((h) => ({ ...h, [q.label]: e.target.value }))}
                      onKeyDown={(e) => { if (e.key === "Enter") quickAdd(q); }}
                      placeholder={q.placeholder}
                      className="min-w-0 flex-1 rounded border border-slate-200 px-2 py-1 text-xs outline-none focus:border-indigo-500"
                    />
                    <button onClick={() => quickAdd(q)} className="shrink-0 rounded bg-indigo-600 px-2 py-1 text-xs font-bold text-white hover:bg-indigo-700">Add</button>
                  </div>
                ))}
              </div>
            </div>

            {profile.links.length === 0 ? (
              <p className="mt-4 rounded-lg bg-slate-50 px-4 py-3 text-sm text-slate-500">
                No links yet. Use quick-add above, or “+ Add a link” for a custom one.
              </p>
            ) : (
              <ul className="mt-4 space-y-3">
                {profile.links.map((link, i) => {
                  const err = validateUrl(link.url);
                  return (
                    <li key={link.id} className={`rounded-xl border p-3 ${link.enabled ? "border-slate-200 bg-white" : "border-slate-200 bg-slate-50 opacity-70"}`}>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-600" dangerouslySetInnerHTML={{ __html: getIcon(link.icon).svg }} />
                        <input
                          value={link.title}
                          onChange={(e) => updateLink(link.id, { title: e.target.value })}
                          placeholder="Link title (e.g. My portfolio)"
                          maxLength={50}
                          className="min-w-[140px] flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-500"
                        />
                        <select
                          value={link.icon}
                          onChange={(e) => updateLink(link.id, { icon: e.target.value })}
                          aria-label="Link icon"
                          className="rounded-lg border border-slate-300 px-2 py-2 text-sm outline-none focus:border-indigo-500"
                        >
                          {ICONS.map((ic) => (
                            <option key={ic.id} value={ic.id}>{ic.label}</option>
                          ))}
                        </select>
                        <div className="flex items-center gap-1">
                          <button onClick={() => moveLink(link.id, -1)} disabled={i === 0} aria-label="Move up" className="rounded-lg border border-slate-300 px-2 py-1.5 text-sm font-bold text-slate-600 disabled:opacity-30">↑</button>
                          <button onClick={() => moveLink(link.id, 1)} disabled={i === profile.links.length - 1} aria-label="Move down" className="rounded-lg border border-slate-300 px-2 py-1.5 text-sm font-bold text-slate-600 disabled:opacity-30">↓</button>
                          <button
                            onClick={() => updateLink(link.id, { enabled: !link.enabled })}
                            className={`rounded-lg px-2.5 py-1.5 text-xs font-bold ${link.enabled ? "bg-emerald-100 text-emerald-700" : "bg-slate-200 text-slate-600"}`}
                          >
                            {link.enabled ? "On" : "Off"}
                          </button>
                          <button
                            onClick={() => setProfile((p) => ({ ...p, links: p.links.filter((l) => l.id !== link.id) }))}
                            aria-label="Delete link"
                            className="rounded-lg border border-red-200 px-2 py-1.5 text-sm font-bold text-red-600 hover:bg-red-50"
                          >
                            ✕
                          </button>
                        </div>
                      </div>
                      <input
                        value={link.url}
                        onChange={(e) => updateLink(link.id, { url: e.target.value })}
                        placeholder="https://example.com"
                        inputMode="url"
                        className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-500"
                      />
                      {link.url.trim() && err && <p className="mt-1 text-xs font-medium text-red-600">{err}</p>}
                      {link.url.trim() && !err && (
                        <p className="mt-1 truncate text-xs text-slate-400">
                          Opens: <a href={normalizeUrl(link.url)} target="_blank" rel="noopener noreferrer" className="text-indigo-600 underline">{normalizeUrl(link.url)}</a>
                        </p>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}
          </section>

          {/* Theme */}
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="text-base font-bold text-slate-900">3 · Pick a theme</h2>
            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-5">
              {THEMES.map((t) => (
                <button
                  key={t.id}
                  onClick={() => update({ themeId: t.id })}
                  className={`overflow-hidden rounded-xl border-2 text-left transition ${profile.themeId === t.id ? "border-indigo-600 ring-2 ring-indigo-100" : "border-slate-200 hover:border-slate-300"}`}
                >
                  <span className="block h-14 w-full" style={{ background: t.pageBg }}>
                    <span className="mx-auto mt-3 block h-2 w-4/5 rounded-full" style={{ background: t.cardBg }} />
                    <span className="mx-auto mt-1.5 block h-2 w-3/5 rounded-full" style={{ background: t.cardBg }} />
                  </span>
                  <span className="block px-2.5 py-2">
                    <span className="block text-xs font-bold text-slate-800">{t.name}</span>
                    <span className="block text-[11px] leading-tight text-slate-500">{t.description}</span>
                  </span>
                </button>
              ))}
            </div>
          </section>

          {/* Share & export */}
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="text-base font-bold text-slate-900">4 · Share &amp; export</h2>
            <p className="mt-1 text-sm text-slate-500">
              The share link opens this exact page in anyone&apos;s browser (your photo is not included in the link — it stays on your device). The HTML download is a complete page you can host anywhere.
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <button onClick={() => copyText("share", shareLink(), "Share link copied — anyone opening it sees your page.")} className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700">
                {copied === "share" ? "✓ Copied!" : "Copy share link"}
              </button>
              <button onClick={() => copyText("html", buildStandaloneHtml(profile), "HTML copied — paste it into any .html file.")} className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50">
                {copied === "html" ? "✓ Copied!" : "Copy page HTML"}
              </button>
              <button onClick={exportHtml} className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50">
                Download .html
              </button>
              <button onClick={() => copyText("json", JSON.stringify(profile, null, 2), "Backup JSON copied.")} className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50">
                {copied === "json" ? "✓ Copied!" : "Copy backup JSON"}
              </button>
              <button onClick={() => importRef.current?.click()} className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50">
                Import backup
              </button>
              <input ref={importRef} type="file" accept="application/json,.json" className="hidden" onChange={(e) => importJson(e.target.files?.[0])} />
            </div>
            {importError && <p className="mt-2 text-sm font-medium text-red-600">{importError}</p>}
          </section>

          {/* How it works */}
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="text-base font-bold text-slate-900">How it works</h2>
            <ol className="mt-2 list-decimal space-y-1 pl-5 text-sm text-slate-600">
              <li>Fill in your profile and add your links — the phone preview updates live.</li>
              <li>Pick a theme that fits your style.</li>
              <li>Download the standalone HTML page and host it anywhere (GitHub Pages, Netlify, your own site), or copy the share link.</li>
              <li>Everything is saved in your browser automatically. No account, no tracking, nothing is uploaded.</li>
            </ol>
          </section>
        </div>

        {/* Phone preview */}
        <div className="lg:sticky lg:top-6 lg:self-start">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-slate-900">Live preview</h2>
              <span className="rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-bold text-emerald-700">Updates as you type</span>
            </div>
            <div className="mx-auto mt-4 w-[320px] max-w-full overflow-hidden rounded-[2.5rem] border-[10px] border-slate-900 shadow-xl">
              <div className="min-h-[560px] px-5 pb-8 pt-10 text-center" style={{ background: theme.pageBg }}>
                {profile.avatarDataUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={profile.avatarDataUrl} alt="" className="mx-auto h-24 w-24 rounded-full object-cover" style={{ border: `3px solid ${theme.accent}` }} />
                ) : (
                  <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full text-3xl font-bold text-white" style={{ background: profile.avatarColor, border: `3px solid ${theme.accent}` }}>
                    {initialsOf(profile.name || "?")}
                  </div>
                )}
                <h3 className="mt-4 text-xl font-bold" style={{ color: theme.pageText }}>{profile.name || "Your name"}</h3>
                {profile.handle && <p className="text-sm" style={{ color: theme.pageMuted }}>{profile.handle.startsWith("@") ? profile.handle : "@" + profile.handle}</p>}
                {profile.bio && <p className="mx-auto mt-3 max-w-[260px] text-sm leading-relaxed" style={{ color: theme.pageMuted }}>{profile.bio}</p>}
                <div className="mt-6 space-y-3">
                  {enabledLinks.length === 0 && (
                    <p className="rounded-xl border border-dashed px-3 py-4 text-sm" style={{ color: theme.pageMuted, borderColor: theme.pageMuted }}>
                      Your links will appear here
                    </p>
                  )}
                  {enabledLinks.map((l) => {
                    const bad = validateUrl(l.url);
                    return (
                      <a
                        key={l.id}
                        href={bad ? undefined : normalizeUrl(l.url)}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => { if (bad) e.preventDefault(); }}
                        className="flex items-center gap-2.5 px-4 py-3.5 text-sm font-semibold shadow-sm transition hover:-translate-y-px"
                        style={{ background: theme.cardBg, color: theme.cardText, borderRadius: theme.radius }}
                      >
                        <span className="inline-flex shrink-0" dangerouslySetInnerHTML={{ __html: getIcon(l.icon).svg }} />
                        <span className="truncate">{l.title || "Untitled link"}</span>
                      </a>
                    );
                  })}
                </div>
                <p className="mt-8 text-[11px]" style={{ color: theme.pageMuted }}>Made with BioLink Studio</p>
              </div>
            </div>
            <p className="mt-3 text-center text-xs text-slate-400">This is how your page looks on a phone. Links in the preview are clickable.</p>
          </div>
        </div>
      </div>

      <footer className="border-t border-slate-200 bg-white py-6 text-center text-xs text-slate-400">
        BioLink Studio — built with Next.js + TypeScript + Tailwind CSS. Your data never leaves your browser.
      </footer>
    </main>
  );
}
