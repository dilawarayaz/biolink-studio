// BioLink Studio — core logic: themes, icons, URL validation, share links,
// standalone-HTML export and profile completeness. Pure functions, no DOM.

export interface BioLinkItem {
  id: string;
  title: string;
  url: string;
  icon: string;
  enabled: boolean;
}

export interface Profile {
  name: string;
  handle: string;
  bio: string;
  /** data-URL of the uploaded avatar photo (may be empty) */
  avatarDataUrl: string;
  /** background colour used when no photo is uploaded (initials avatar) */
  avatarColor: string;
  themeId: string;
  links: BioLinkItem[];
}

export interface Theme {
  id: string;
  name: string;
  description: string;
  /** CSS background for the page / phone preview */
  pageBg: string;
  /** link button background */
  cardBg: string;
  /** link button text colour */
  cardText: string;
  /** accent colour (avatar ring, highlights) */
  accent: string;
  /** name/handle/bio text colour on the page background */
  pageText: string;
  /** page secondary text colour */
  pageMuted: string;
  /** button corner style */
  radius: string;
}

export const THEMES: Theme[] = [
  {
    id: "midnight", name: "Midnight", description: "Deep navy, clean white buttons",
    pageBg: "linear-gradient(180deg,#0f172a 0%,#1e293b 100%)",
    cardBg: "#ffffff", cardText: "#0f172a", accent: "#38bdf8",
    pageText: "#f8fafc", pageMuted: "#94a3b8", radius: "9999px",
  },
  {
    id: "sunset", name: "Sunset", description: "Warm orange to pink gradient",
    pageBg: "linear-gradient(180deg,#f97316 0%,#ec4899 55%,#8b5cf6 100%)",
    cardBg: "rgba(255,255,255,0.92)", cardText: "#431407", accent: "#fde047",
    pageText: "#ffffff", pageMuted: "#ffe4e6", radius: "9999px",
  },
  {
    id: "forest", name: "Forest", description: "Calm deep green, soft cream cards",
    pageBg: "linear-gradient(180deg,#052e16 0%,#14532d 100%)",
    cardBg: "#fefce8", cardText: "#14532d", accent: "#facc15",
    pageText: "#f0fdf4", pageMuted: "#bbf7d0", radius: "14px",
  },
  {
    id: "ocean", name: "Ocean", description: "Fresh sky blue to teal",
    pageBg: "linear-gradient(180deg,#0369a1 0%,#0ea5e9 55%,#2dd4bf 100%)",
    cardBg: "#ffffff", cardText: "#0c4a6e", accent: "#fde047",
    pageText: "#ffffff", pageMuted: "#cffafe", radius: "9999px",
  },
  {
    id: "lavender", name: "Lavender", description: "Soft purple, gentle and friendly",
    pageBg: "linear-gradient(180deg,#ede9fe 0%,#ddd6fe 60%,#c4b5fd 100%)",
    cardBg: "#ffffff", cardText: "#4c1d95", accent: "#7c3aed",
    pageText: "#2e1065", pageMuted: "#6b7280", radius: "16px",
  },
  {
    id: "minimal", name: "Minimal", description: "Plain white, bold black buttons",
    pageBg: "#ffffff",
    cardBg: "#111827", cardText: "#ffffff", accent: "#111827",
    pageText: "#111827", pageMuted: "#6b7280", radius: "10px",
  },
  {
    id: "candy", name: "Candy", description: "Playful pink, rounded and bright",
    pageBg: "linear-gradient(180deg,#fdf2f8 0%,#fce7f3 55%,#fbcfe8 100%)",
    cardBg: "#ec4899", cardText: "#ffffff", accent: "#be185d",
    pageText: "#831843", pageMuted: "#9d174d", radius: "9999px",
  },
  {
    id: "mono", name: "Mono", description: "Pure black, high contrast white",
    pageBg: "#000000",
    cardBg: "#ffffff", cardText: "#000000", accent: "#ffffff",
    pageText: "#ffffff", pageMuted: "#a3a3a3", radius: "0px",
  },
  {
    id: "peach", name: "Peach", description: "Warm cream, soft terracotta cards",
    pageBg: "linear-gradient(180deg,#fff7ed 0%,#ffedd5 100%)",
    cardBg: "#fff7ed", cardText: "#7c2d12", accent: "#ea580c",
    pageText: "#431407", pageMuted: "#9a3412", radius: "18px",
  },
  {
    id: "slate", name: "Slate", description: "Cool grey gradient, professional",
    pageBg: "linear-gradient(180deg,#334155 0%,#64748b 100%)",
    cardBg: "#f8fafc", cardText: "#1e293b", accent: "#e2e8f0",
    pageText: "#f8fafc", pageMuted: "#cbd5e1", radius: "12px",
  },
];

export function getTheme(id: string): Theme {
  return THEMES.find((t) => t.id === id) ?? THEMES[0];
}

export interface IconDef {
  id: string;
  label: string;
  /** inner SVG markup (24x24, stroke-based) */
  svg: string;
}

const S = (inner: string) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${inner}</svg>`;

export const ICONS: IconDef[] = [
  { id: "globe", label: "Website", svg: S(`<circle cx="12" cy="12" r="10"/><path d="M2 12h20"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>`) },
  { id: "link", label: "Link", svg: S(`<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>`) },
  { id: "mail", label: "Email", svg: S(`<rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>`) },
  { id: "camera", label: "Photo / Instagram", svg: S(`<path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z"/><circle cx="12" cy="13" r="3"/>`) },
  { id: "play", label: "Video / YouTube", svg: S(`<polygon points="6 3 20 12 6 21 6 3"/>`) },
  { id: "music", label: "Music / TikTok", svg: S(`<path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>`) },
  { id: "code", label: "Code / GitHub", svg: S(`<polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/>`) },
  { id: "briefcase", label: "Work / LinkedIn", svg: S(`<rect width="20" height="14" x="2" y="7" rx="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/>`) },
  { id: "chat", label: "Chat / WhatsApp", svg: S(`<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>`) },
  { id: "bag", label: "Shop", svg: S(`<path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/>`) },
  { id: "calendar", label: "Book / Calendar", svg: S(`<rect width="18" height="18" x="3" y="4" rx="2"/><path d="M16 2v4"/><path d="M8 2v4"/><path d="M3 10h18"/>`) },
  { id: "star", label: "Star / Favourite", svg: S(`<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>`) },
  { id: "image", label: "Gallery", svg: S(`<rect width="18" height="18" x="3" y="3" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/>`) },
  { id: "file", label: "Document / CV", svg: S(`<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M10 9H8"/><path d="M16 13H8"/><path d="M16 17H8"/>`) },
  { id: "pin", label: "Location", svg: S(`<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/>`) },
  { id: "at", label: "Social handle", svg: S(`<circle cx="12" cy="12" r="4"/><path d="M16 8v5a3 3 0 0 0 6 0v-1a10 10 0 1 0-4 8"/>`) },
];

export function getIcon(id: string): IconDef {
  return ICONS.find((i) => i.id === id) ?? ICONS[1];
}

export interface QuickAdd {
  label: string;
  title: string;
  urlPrefix: string;
  placeholder: string;
  icon: string;
}

export const QUICK_ADD: QuickAdd[] = [
  { label: "Instagram", title: "Instagram", urlPrefix: "https://instagram.com/", placeholder: "yourname", icon: "camera" },
  { label: "YouTube", title: "YouTube", urlPrefix: "https://youtube.com/@", placeholder: "yourchannel", icon: "play" },
  { label: "TikTok", title: "TikTok", urlPrefix: "https://tiktok.com/@", placeholder: "yourname", icon: "music" },
  { label: "X / Twitter", title: "X (Twitter)", urlPrefix: "https://x.com/", placeholder: "yourname", icon: "at" },
  { label: "GitHub", title: "GitHub", urlPrefix: "https://github.com/", placeholder: "yourname", icon: "code" },
  { label: "LinkedIn", title: "LinkedIn", urlPrefix: "https://linkedin.com/in/", placeholder: "yourname", icon: "briefcase" },
  { label: "WhatsApp", title: "WhatsApp me", urlPrefix: "https://wa.me/", placeholder: "923001234567", icon: "chat" },
  { label: "Email", title: "Email me", urlPrefix: "mailto:", placeholder: "you@example.com", icon: "mail" },
  { label: "Website", title: "My website", urlPrefix: "https://", placeholder: "yourwebsite.com", icon: "globe" },
  { label: "Portfolio", title: "My portfolio", urlPrefix: "https://", placeholder: "yourportfolio.com", icon: "star" },
];

export const AVATAR_COLORS = [
  "#4f46e5", "#0ea5e9", "#10b981", "#f59e0b",
  "#ef4444", "#ec4899", "#8b5cf6", "#14b8a6",
  "#f97316", "#64748b", "#111827", "#65a30d",
];

/** Add https:// when the user typed a bare domain. mailto: / tel: pass through. */
export function normalizeUrl(raw: string): string {
  const url = raw.trim();
  if (!url) return "";
  if (/^(https?:\/\/|mailto:|tel:)/i.test(url)) return url;
  return "https://" + url;
}

/** Returns an error message, or null when the URL is usable. */
export function validateUrl(raw: string): string | null {
  const url = raw.trim();
  if (!url) return "Add a link first.";
  if (/^mailto:/i.test(url)) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(url.slice(7)) ? null : "That email address looks wrong.";
  }
  if (/^tel:/i.test(url)) {
    return /^\+?[0-9][0-9\s\-()]{5,}$/.test(url.slice(4)) ? null : "That phone number looks wrong.";
  }
  const full = normalizeUrl(url);
  try {
    const parsed = new URL(full);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") return "Use an http(s) link, a mailto: or a tel: link.";
    if (!parsed.hostname.includes(".")) return "That domain looks incomplete (e.g. example.com).";
    if (/\s/.test(full)) return "Links cannot contain spaces.";
    return null;
  } catch {
    return "That doesn't look like a valid link.";
  }
}

export function initialsOf(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

/** 0–100 profile completeness, with the reasons that are still missing. */
export function completeness(p: Profile): { score: number; missing: string[] } {
  const missing: string[] = [];
  let score = 0;
  if (p.name.trim()) score += 20; else missing.push("Add your display name");
  if (p.handle.trim()) score += 10; else missing.push("Add your @handle");
  if (p.bio.trim()) score += 15; else missing.push("Write a short bio");
  if (p.avatarDataUrl) score += 15; else missing.push("Upload a profile photo");
  const enabled = p.links.filter((l) => l.enabled && l.title.trim() && !validateUrl(l.url));
  if (enabled.length >= 1) score += 20; else missing.push("Add at least one link");
  if (enabled.length >= 3) score += 10; else if (enabled.length >= 1) missing.push("Add 2 more links for a fuller page");
  if (p.themeId && p.themeId !== "midnight") score += 10; else if (p.themeId === "midnight") missing.push("Pick a theme you like");
  return { score, missing };
}

export function newId(): string {
  return Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-4);
}

export function emptyProfile(): Profile {
  return {
    name: "", handle: "", bio: "",
    avatarDataUrl: "", avatarColor: "#4f46e5",
    themeId: "midnight", links: [],
  };
}

export const SAMPLE_PROFILE: Profile = {
  name: "Alex Morgan",
  handle: "@alexbuilds",
  bio: "Full-stack developer · I build small useful tools on the web. Currently open to work.",
  avatarDataUrl: "",
  avatarColor: "#0ea5e9",
  themeId: "sunset",
  links: [
    { id: "s1", title: "My portfolio", url: "https://example.com", icon: "star", enabled: true },
    { id: "s2", title: "GitHub", url: "https://github.com", icon: "code", enabled: true },
    { id: "s3", title: "LinkedIn", url: "https://linkedin.com", icon: "briefcase", enabled: true },
    { id: "s4", title: "YouTube channel", url: "https://youtube.com", icon: "play", enabled: true },
    { id: "s5", title: "Email me", url: "mailto:alex@example.com", icon: "mail", enabled: true },
  ],
};

/** Encode a profile into a short shareable string (avatar photo excluded — too big for a URL). */
export function encodeShare(p: Profile): string {
  const slim: Profile = { ...p, avatarDataUrl: "" };
  const json = JSON.stringify(slim);
  const b64 = Buffer.from(json, "utf-8").toString("base64");
  return b64.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

export function decodeShare(encoded: string): Profile | null {
  try {
    const b64 = encoded.replace(/-/g, "+").replace(/_/g, "/");
    const json = Buffer.from(b64, "base64").toString("utf-8");
    const parsed = JSON.parse(json) as Partial<Profile>;
    if (typeof parsed !== "object" || parsed === null) return null;
    const base = emptyProfile();
    return {
      ...base,
      ...parsed,
      avatarDataUrl: "",
      links: Array.isArray(parsed.links)
        ? parsed.links.filter((l) => l && typeof l.title === "string" && typeof l.url === "string")
            .map((l) => ({
              id: typeof l.id === "string" ? l.id : newId(),
              title: l.title, url: l.url,
              icon: typeof l.icon === "string" ? l.icon : "link",
              enabled: l.enabled !== false,
            }))
        : [],
    };
  } catch {
    return null;
  }
}

function escapeHtml(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}

/** Build a fully self-contained HTML page for the profile (no external assets). */
export function buildStandaloneHtml(p: Profile): string {
  const theme = getTheme(p.themeId);
  const enabled = p.links.filter((l) => l.enabled && l.title.trim() && !validateUrl(l.url));
  const avatar = p.avatarDataUrl
    ? `<img src="${escapeHtml(p.avatarDataUrl)}" alt="" style="width:96px;height:96px;border-radius:50%;object-fit:cover;border:3px solid ${theme.accent}">`
    : `<div style="width:96px;height:96px;border-radius:50%;background:${p.avatarColor};color:#fff;display:flex;align-items:center;justify-content:center;font-size:36px;font-weight:700;border:3px solid ${theme.accent}">${escapeHtml(initialsOf(p.name || "?"))}</div>`;
  const linksHtml = enabled.map((l) => {
    const icon = getIcon(l.icon);
    return `<a href="${escapeHtml(normalizeUrl(l.url))}" target="_blank" rel="noopener noreferrer" style="display:flex;align-items:center;gap:10px;background:${theme.cardBg};color:${theme.cardText};text-decoration:none;padding:14px 18px;border-radius:${theme.radius};font-weight:600;font-size:15px;box-shadow:0 2px 10px rgba(0,0,0,.12)"><span style="display:inline-flex;flex:none">${icon.svg}</span><span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${escapeHtml(l.title)}</span></a>`;
  }).join("\n");
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${escapeHtml(p.name || "My links")} | BioLink</title>
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif; background: ${theme.pageBg}; color: ${theme.pageText}; min-height: 100vh; display: flex; justify-content: center; padding: 40px 16px; }
  .wrap { width: 100%; max-width: 420px; text-align: center; }
  h1 { font-size: 24px; margin: 16px 0 2px; }
  .handle { color: ${theme.pageMuted}; font-size: 14px; margin-bottom: 12px; }
  .bio { color: ${theme.pageMuted}; font-size: 15px; line-height: 1.5; margin-bottom: 28px; white-space: pre-line; }
  .links { display: flex; flex-direction: column; gap: 12px; }
  .links a:hover { transform: translateY(-1px); }
  footer { margin-top: 32px; font-size: 12px; color: ${theme.pageMuted}; }
</style>
</head>
<body>
<div class="wrap">
  ${avatar}
  <h1>${escapeHtml(p.name || "Your name")}</h1>
  ${p.handle ? `<div class="handle">${escapeHtml(p.handle.startsWith("@") ? p.handle : "@" + p.handle)}</div>` : ""}
  ${p.bio ? `<p class="bio">${escapeHtml(p.bio)}</p>` : ""}
  <div class="links">
${linksHtml}
  </div>
  <footer>Made with BioLink Studio</footer>
</div>
</body>
</html>`;
}
