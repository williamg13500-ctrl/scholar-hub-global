const YT_ID = /^[A-Za-z0-9_-]{11}$/;
const VIMEO_ID = /^\d{1,12}$/;

function parseStart(v: string | null): number | null {
  if (!v) return null;
  const m = /^(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s?)?$/.exec(v);
  if (!m || !v.length) return null;
  const s = (+(m[1] ?? 0)) * 3600 + (+(m[2] ?? 0)) * 60 + +(m[3] ?? 0);
  return s > 0 && s < 86400 ? s : null;
}

function yt(id: string | null | undefined, start: number | null): string | null {
  if (!id || !YT_ID.test(id)) return null;
  return `https://www.youtube-nocookie.com/embed/${id}${start ? `?start=${start}` : ""}`;
}

/**
 * Returns a safe embed URL for allowed providers (YouTube via youtube-nocookie, Vimeo player) or null.
 */
export function toSafeVideoEmbed(raw: string | null | undefined): string | null {
  if (typeof raw !== "string") return null;
  const input = raw.trim();
  if (!/^https:\/\//i.test(input)) return null;
  let u: URL;
  try {
    u = new URL(input);
  } catch {
    return null;
  }
  if (u.protocol !== "https:" || u.port !== "" || u.username || u.password) return null;
  const host = u.hostname.toLowerCase();
  const parts = u.pathname.split("/").filter(Boolean);
  const start = parseStart(u.searchParams.get("start") ?? u.searchParams.get("t"));

  if (host === "youtube.com" || host === "www.youtube.com" || host === "m.youtube.com") {
    if (parts.length === 1 && parts[0] === "watch") return yt(u.searchParams.get("v"), start);
    return null;
  }
  if (host === "youtu.be") return parts.length === 1 ? yt(parts[0], start) : null;
  if (host === "youtube-nocookie.com" || host === "www.youtube-nocookie.com") {
    return parts.length === 2 && parts[0] === "embed" ? yt(parts[1], start) : null;
  }
  if (host === "player.vimeo.com") {
    if (parts.length === 2 && parts[0] === "video" && VIMEO_ID.test(parts[1])) {
      const h = u.searchParams.get("h");
      const hash = h && /^[a-f0-9]{6,32}$/i.test(h) ? `?h=${h}` : "";
      return `https://player.vimeo.com/video/${parts[1]}${hash}`;
    }
    return null;
  }
  return null;
}
