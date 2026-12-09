// Unit tests for lib/biolink.ts — run with: npx tsx test-lib.mts
import {
  buildStandaloneHtml,
  completeness,
  decodeShare,
  emptyProfile,
  encodeShare,
  getIcon,
  getTheme,
  initialsOf,
  newId,
  normalizeUrl,
  SAMPLE_PROFILE,
  THEMES,
  validateUrl,
} from "./lib/biolink";

let passed = 0;
let failed = 0;

function check(name: string, cond: boolean, extra?: string) {
  if (cond) { passed++; console.log(`  PASS ${name}`); }
  else { failed++; console.log(`  FAIL ${name}${extra ? " — " + extra : ""}`); }
}

// themes
check("10 themes defined", THEMES.length === 10);
check("theme ids unique", new Set(THEMES.map((t) => t.id)).size === 10);
check("getTheme fallback", getTheme("nope").id === "midnight");
check("every theme has colours", THEMES.every((t) => t.pageBg && t.cardBg && t.cardText && t.accent && t.pageText));

// icons
check("getIcon fallback is link", getIcon("nope").id === "link");
check("getIcon globe has svg", getIcon("globe").svg.includes("<svg"));

// url validation
check("normalize adds https", normalizeUrl("example.com") === "https://example.com");
check("normalize keeps https", normalizeUrl("https://x.com") === "https://x.com");
check("normalize keeps mailto", normalizeUrl("mailto:a@b.com") === "mailto:a@b.com");
check("validate empty", validateUrl("") !== null);
check("validate good url", validateUrl("https://github.com/dilawarayaz") === null);
check("validate bare domain ok", validateUrl("example.com") === null);
check("validate bad domain", validateUrl("nota domain") !== null);
check("validate no dot", validateUrl("https://localhost") !== null);
check("validate good mailto", validateUrl("mailto:a@b.com") === null);
check("validate bad mailto", validateUrl("mailto:notanemail") !== null);
check("validate good tel", validateUrl("tel:+923001234567") === null);

// initials
check("initials two words", initialsOf("Dilawar Ayaz") === "DA");
check("initials one word", initialsOf("Alex") === "AL");
check("initials empty", initialsOf("") === "?");
check("initials trims", initialsOf("  mary  jane ") === "MJ");

// completeness
const empty = emptyProfile();
check("empty profile score 0", completeness(empty).score === 0, `got ${completeness(empty).score}`);
check("sample profile high score", completeness(SAMPLE_PROFILE).score === 85, `got ${completeness(SAMPLE_PROFILE).score}`); // no avatar photo: 20+10+15+0+20+10+10
const oneLink = { ...emptyProfile(), name: "A", handle: "@a", bio: "hi", avatarDataUrl: "data:image/png;base64,x", links: [{ id: "1", title: "Site", url: "https://example.com", icon: "globe", enabled: true }] };
check("near-complete profile", completeness(oneLink).score === 80, `got ${completeness(oneLink).score}`); // 20+10+15+15+20, default theme + only 1 link

// share encode/decode round trip
const encoded = encodeShare(SAMPLE_PROFILE);
check("encode produces url-safe string", !/[+/=]/.test(encoded));
const decoded = decodeShare(encoded);
check("decode round trip name", decoded?.name === SAMPLE_PROFILE.name);
check("decode round trip links", decoded?.links.length === SAMPLE_PROFILE.links.length);
check("decode drops avatar", decoded?.avatarDataUrl === "");
check("decode garbage returns null", decodeShare("!!!not-base64!!!") === null);
check("decode empty returns null", decodeShare("") === null);

// standalone html
const html = buildStandaloneHtml(SAMPLE_PROFILE);
check("html is a full document", html.startsWith("<!DOCTYPE html>") && html.includes("</html>"));
check("html contains name", html.includes("Alex Morgan"));
check("html contains handle", html.includes("@alexbuilds"));
check("html contains all enabled links", SAMPLE_PROFILE.links.every((l) => html.includes(l.title)));
check("html escapes injection", !buildStandaloneHtml({ ...SAMPLE_PROFILE, name: "<script>alert(1)</script>" }).includes("<script>alert"));
check("html has no scripts or remote images", !/<script/i.test(html) && !/src="http/i.test(html));
const disabled = buildStandaloneHtml({ ...SAMPLE_PROFILE, links: SAMPLE_PROFILE.links.map((l) => ({ ...l, enabled: false })) });
check("disabled links excluded", !disabled.includes("My portfolio"));

// ids
check("newId unique", newId() !== newId());

console.log(`\n${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
