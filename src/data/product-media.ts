// Fill each model's video URL when available. YouTube / Vimeo share links and
// MP4/WebM files work directly. Other platforms need their iframe player URL,
// not an HTML embed snippet or an ordinary watch page.
export const productVideoLinks: Record<string, string> = {
  'JY-YJV-3×25': '',
  'JY-MI-3×10': '',
  'JY-KVV-10×1.5': '',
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
