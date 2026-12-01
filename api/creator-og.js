const DEFAULT_API_BASE = "https://brandio.onrender.com";
const SITE_ORIGIN = "https://www.brandio.space";
const FALLBACK_IMAGE = `${SITE_ORIGIN}/icons/brandio-ac89277368-512.png`;

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function cleanText(value, maxLen = 180) {
  const normalized = String(value ?? "")
    .replace(/\s+/g, " ")
    .trim();
  if (!normalized) return "";
  return normalized.length > maxLen
    ? `${normalized.slice(0, maxLen - 1).trimEnd()}...`
    : normalized;
}

async function fetchCreator(username) {
  const apiBase = (process.env.API_BASE_URL || DEFAULT_API_BASE).replace(/\/+$/, "");
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 2500);
  try {
    const res = await fetch(
      `${apiBase}/api/media-kit/public/${encodeURIComponent(username)}`,
      {
        headers: { Accept: "application/json" },
        signal: controller.signal
      }
    );
    if (!res.ok) return null;
    const data = await res.json();
    return data?.creator || data?.media_kit || data || null;
  } catch {
    return null;
  } finally {
    clearTimeout(timeout);
  }
}

export default async function handler(req, res) {
  const rawUsername = Array.isArray(req.query?.username)
    ? req.query.username[0]
    : req.query?.username || "";
  const rawMode = Array.isArray(req.query?.mode)
    ? req.query.mode[0]
    : req.query?.mode || "profile";

  const username = String(rawUsername).trim();
  const mode = rawMode === "work" ? "work" : "profile";
  const creator = username ? await fetchCreator(username) : null;

  const displayName = cleanText(
    creator?.display_name || creator?.username || username || "Creator",
    70
  );
  const handle = cleanText(creator?.public_slug || creator?.username || username, 60);
  const headline = cleanText(creator?.headline || creator?.primary_niche || "", 90);
  const bio = cleanText(creator?.bio || "", 170);

  const rawImage = creator?.profile_image_url;
  const image =
    typeof rawImage === "string" && /^https?:\/\//i.test(rawImage)
      ? rawImage
      : FALLBACK_IMAGE;

  const path =
    mode === "work"
      ? `/${encodeURIComponent(handle || username)}/work-with-me`
      : `/${encodeURIComponent(handle || username)}`;
  const canonicalUrl = `${SITE_ORIGIN}${path}`;

  let title;
  let description;

  if (mode === "work") {
    title = `Work with ${displayName}`;
    description = cleanText(
      `Send a brand collaboration brief directly to ${displayName}${
        headline ? ` (${headline})` : ""
      } with your deliverables, timing, and budget.`,
      180
    );
  } else {
    title = headline ? `${displayName} - ${headline}` : `${displayName} - Creator Media Kit`;
    description =
      bio ||
      cleanText(
        `Explore ${displayName}'s creator media kit, audience insights, past brand collaborations, and services.`,
        180
      );
  }

  const html = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${escapeHtml(title)}</title>
    <meta name="description" content="${escapeHtml(description)}" />
    <link rel="canonical" href="${escapeHtml(canonicalUrl)}" />
    <meta property="og:type" content="profile" />
    <meta property="og:site_name" content="${escapeHtml(displayName)}" />
    <meta property="og:title" content="${escapeHtml(title)}" />
    <meta property="og:description" content="${escapeHtml(description)}" />
    <meta property="og:url" content="${escapeHtml(canonicalUrl)}" />
    <meta property="og:image" content="${escapeHtml(image)}" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${escapeHtml(title)}" />
    <meta name="twitter:description" content="${escapeHtml(description)}" />
    <meta name="twitter:image" content="${escapeHtml(image)}" />
  </head>
  <body>
    <h1>${escapeHtml(title)}</h1>
    <p>${escapeHtml(description)}</p>
    <a href="${escapeHtml(canonicalUrl)}">Open page</a>
  </body>
</html>`;

  res.setHeader("Content-Type", "text/html; charset=utf-8");
  res.setHeader("Cache-Control", "public, s-maxage=300, stale-while-revalidate=600");
  res.status(200).send(html);
}
