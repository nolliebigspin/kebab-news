import type { BeforeSendEvent } from "@vercel/analytics/next";

const PUBLIC_PAGES = new Set([
  "/",
  "/artikel",
  "/themen",
  "/lernen",
  "/lernen/framing",
  "/methodik",
  "/ueber-uns",
]);

// Allow only public reading routes. Never forward searches, fragments, auth
// callbacks or arbitrary paths from 404s. Slugs follow generateStorySlug.
export function isPublicPage(path: string) {
  return PUBLIC_PAGES.has(path) || /^\/(artikel|themen)\/[a-z0-9-]{1,60}-[a-z0-9]{6}$/.test(path);
}

export function publicPageview(event: BeforeSendEvent): BeforeSendEvent | null {
  if (event.type !== "pageview" || !URL.canParse(event.url)) return null;
  const { origin, pathname } = new URL(event.url);
  if (!isPublicPage(pathname)) return null;
  return { ...event, url: origin + pathname };
}
