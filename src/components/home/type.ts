// Home type scale (confirmed 2026-12-01 / 12-10, kept as the home page exception to the 14px rule).
// Desktop sizes follow the 1920 artboard (px / 19.2 = vw); phones use the confirmed 2026-12-07 scale:
// 28px section titles, 18px subtitles, 14px / 1.6 body, 12px notes.
export const sectionTitle = 'text-[28px]/[1.2] font-medium capitalize tracking-[-1.2px] lg:tracking-[-0.04em] lg:text-[2.396vw]/[2.917vw]';
export const cardTitle = 'text-lg/6 font-medium capitalize tracking-[-0.02em] lg:text-[1.25vw]/[1.51vw]';
// 18u: the description under a section title.
export const introSize = 'text-sm/[1.6] tracking-[-0.01em] lg:text-[0.9375vw]/[1.25vw] lg:tracking-[-0.02em]';
export const intro = `${introSize} text-body`;
// 14u: other home body copy.
export const bodySize = 'text-sm/[1.6] tracking-[-0.01em] lg:text-[0.729vw]/[1.042vw] lg:tracking-[-0.02em]';
export const body = `${bodySize} text-body`;
// 12u: labels, captions and dates.
export const tag = 'text-xs/4 tracking-[-0.01em] lg:text-[0.625vw]/[0.781vw] lg:tracking-[-0.02em]';
// 15u numbers such as (01).
export const number = 'text-[15px]/[18px] font-light tabular-nums lg:text-[0.781vw]/[0.9375vw]';
// Section rhythm: each block keeps the confirmed 80u (phone 0) gap inside its own background, plus
// the concise sections' clamp(56px, 88u, 110px) padding (phone 32px).
export const conciseSection = 'py-8 lg:pb-[clamp(56px,4.583vw,110px)] lg:pt-[calc(clamp(56px,4.583vw,110px)+4.167vw)]';
