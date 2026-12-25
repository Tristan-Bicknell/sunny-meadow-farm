// Tiny helpers for building the screens.
import { ART } from './world.js';
export const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const el = h => { const t = document.createElement('template'); t.innerHTML = h.trim(); return t.content.firstChild; };
export const layer = h => { const e = el(h); document.getElementById('layer').append(e); return e; };
// a picture from the art sheets, scaled to fit a square box
export function art(k, px, cls = '') { const s = ART[k]; if (!s) return ''; const z = px / Math.max(s.w, s.h); return `<i class="ic ${cls}" style="width:${px}px;height:${px}px;background-image:url(${s.url});background-size:${s.im.width * z}px ${s.im.height * z}px;background-position:${-s.x * z + (px - s.w * z) / 2}px ${-s.y * z + (px - s.h * z) / 2}px;${s.w !== s.h ? `clip-path:inset(${(px - s.h * z) / 2}px ${(px - s.w * z) / 2}px)` : ''}"></i>`; }
export const ic = (k, px = 30) => art(k, px);
