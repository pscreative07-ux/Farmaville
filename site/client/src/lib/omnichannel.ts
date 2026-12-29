/** Only owner-confirmed storefront/profile URLs belong here. No generic platform redirects. */
export type ExternalChannel = "ifood" | "instagram" | "tiktok";
export const officialChannels: Record<ExternalChannel, string | null> = {
  ifood: import.meta.env?.VITE_FARMAVILLE_IFOOD || null,
  instagram: import.meta.env?.VITE_FARMAVILLE_INSTAGRAM || null,
  tiktok: import.meta.env?.VITE_FARMAVILLE_TIKTOK || null,
};
export function validatedChannel(key: ExternalChannel, raw: string | null): string | null {
  if (!raw) return null;
  try {
    const url = new URL(raw);
    if (url.protocol !== "https:" || url.username || url.password || url.port) return null;
    const host = url.hostname.replace(/^www\./, "");
    const path = url.pathname;
    if (key === "ifood" && host === "ifood.com.br" && /^\/delivery\/.+\/.+/.test(path)) return url.href;
    if (key === "instagram" && host === "instagram.com" && /^\/[a-zA-Z0-9_.]+\/?$/.test(path) && !/^\/(accounts|explore|reels|direct|p|stories)\/?$/i.test(path)) return url.href;
    if (key === "tiktok" && host === "tiktok.com" && /^\/@[a-zA-Z0-9_.]+\/?$/.test(path)) return url.href;
  } catch { /* Invalid or absent configuration stays inactive. */ }
  return null;
}
export const channelUrl = (key: ExternalChannel) => validatedChannel(key, officialChannels[key]);
export const channelLabels = { catalog: "Catálogo", whatsapp: "WhatsApp", store: "Loja / retirada", ifood: "iFood", instagram: "Instagram", tiktok: "TikTok", campaign: "Vitrine editorial", assistant: "Assistente" } as const;
export type ChannelEvent = keyof typeof channelLabels;
const storageKey = "farmaville.rc16.channel-counts";
export const countEvent = "farmaville:rc16-counts";
export function readChannelCounts(): Partial<Record<ChannelEvent, number>> {
  try {
    const source = JSON.parse(window.localStorage.getItem(storageKey) || "{}");
    return Object.fromEntries(Object.keys(channelLabels).filter(k => Number.isSafeInteger(source?.[k]) && source[k] >= 0).map(k => [k, source[k]]));
  } catch { return {}; }
}
export function trackChannel(key: ChannelEvent) {
  try {
    const counts = readChannelCounts();
    counts[key] = Math.min(Number.MAX_SAFE_INTEGER, (counts[key] || 0) + 1);
    window.localStorage.setItem(storageKey, JSON.stringify(counts));
    window.dispatchEvent(new Event(countEvent));
  } catch { /* No consent-dependent external tracking or purchase interruption. */ }
}
export function clearChannelCounts() {
  try { window.localStorage.removeItem(storageKey); window.dispatchEvent(new Event(countEvent)); } catch { /* unavailable */ }
}
