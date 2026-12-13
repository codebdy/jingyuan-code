// Fill each product line's video URL when available. YouTube / Vimeo share links and
// MP4/WebM files work directly. Other platforms need their iframe player URL,
// not an HTML embed snippet or an ordinary watch page.
// Keyed by the product line name (the `model` field of src/content/products/<slug>.md).
export const productVideoLinks: Record<string, string> = {
  'LV XLPE Power Cable': '',
  'PVC Control Cable': '',
  'PVC Building Wire': '',
  'PVC Flexible & Screened Cord': '',
  'LSZH Cable': '',
  'B1 Fire-Safety Cable': '',
  'Mineral Insulated Cable': '',
  'MV XLPE Power Cable': '',
  'Aerial Bundled Cable': '',
  'ACSR Conductor': '',
  'Aluminium Alloy Power Cable': '',
};
export function resolveProductVideo(value: string): { kind: 'video' | 'iframe'; src: string } | null {
  let url: URL;
  try { url = new URL(value); } catch { return null; }
  if (!['https:', 'http:'].includes(url.protocol)) return null;
  if (/\.(mp4|webm|og[gv])$/i.test(url.pathname)) return { kind: 'video', src: url.href };
  if (url.protocol !== 'https:') return null;
  const host = url.hostname.toLowerCase();
  if (['youtu.be','youtube.com','www.youtube.com','m.youtube.com','youtube-nocookie.com','www.youtube-nocookie.com'].includes(host)) {
    const parts = url.pathname.split('/').filter(Boolean);
    const id = host === 'youtu.be' ? parts[0] : url.searchParams.get('v') ?? (['embed','shorts','live'].includes(parts[0]) ? parts[1] : '');
    if (!id || !/^[\w-]{11}$/.test(id)) return null;
    const embedHost = host.endsWith('youtube-nocookie.com') ? 'www.youtube-nocookie.com' : 'www.youtube.com';
    return { kind: 'iframe', src: `https://${embedHost}/embed/${id}?autoplay=1&playsinline=1` };
  }
  if (['vimeo.com','www.vimeo.com','player.vimeo.com'].includes(host)) {
    const parts = url.pathname.split('/').filter(Boolean);
    const id = parts[0] === 'video' ? parts[1] : parts[0];
    if (!id || !/^\d+$/.test(id)) return null;
    const player = new URL(`https://player.vimeo.com/video/${id}`);
    const hash = url.searchParams.get('h') || (parts[0] !== 'video' ? parts[1] : '');
    if (hash) player.searchParams.set('h', hash);
    player.searchParams.set('autoplay', '1');
    return { kind: 'iframe', src: player.href };
  }
  return { kind: 'iframe', src: url.href };
}
