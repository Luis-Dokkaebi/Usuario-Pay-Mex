// Utilidades de interfaz: escape de HTML, formatos, insignias, iconos e ilustraciones.
import { STATUS, TREND_LABELS } from './data.js';

const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
export const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ESC[c]);

export const money = (n, currency = 'MXN') =>
  `${new Intl.NumberFormat('es-MX', { style: 'currency', currency, maximumFractionDigits: n < 1000 ? 2 : 0 }).format(n)}${currency === 'MXN' ? ' MXN' : ''}`;

export const fmtDate = (iso) => {
  if (!iso) return '—';
  const d = new Date(iso.length === 10 ? `${iso}T12:00:00Z` : iso);
  return d.toLocaleDateString('es-MX', { day: 'numeric', month: 'short', year: 'numeric' });
};

export function badge(statusKey, extraClass = '') {
  const s = STATUS[statusKey] || { label: statusKey, tone: 'muted', help: '' };
  return `<span class="badge t-${s.tone} ${extraClass}" title="${esc(s.help)}">${esc(s.label)}</span>`;
}

export function trendBadge(trend) {
  const t = TREND_LABELS[trend];
  return `<span class="chip t-${t.tone}">${esc(t.label)}</span>`;
}

export function toneBadge(label, tone) {
  return `<span class="badge t-${tone}">${esc(label)}</span>`;
}

const ICONS = {
  home: '<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
  trend: '<path d="M3 17l6-6 4 4 8-8"/><path d="M15 7h6v6"/>',
  cart: '<circle cx="9" cy="20" r="1.5"/><circle cx="18" cy="20" r="1.5"/><path d="M2 3h3l2.7 12.2a1 1 0 0 0 1 .8h9.6a1 1 0 0 0 1-.8L21 7H6"/>',
  box: '<path d="M21 8l-9-5-9 5v8l9 5 9-5z"/><path d="M3 8l9 5 9-5M12 13v8"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/>',
  bell: '<path d="M6 16V11a6 6 0 1 1 12 0v5l2 2H4z"/><path d="M10 20a2 2 0 0 0 4 0"/>',
  pin: '<path d="M12 21s7-6.2 7-12a7 7 0 1 0-14 0c0 5.8 7 12 7 12z"/><circle cx="12" cy="9" r="2.5"/>',
  back: '<path d="M15 18l-6-6 6-6"/>',
  chevron: '<path d="M9 6l6 6-6 6"/>',
  bookmark: '<path d="M6 3h12v18l-6-4-6 4z"/>',
  share: '<circle cx="18" cy="5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="19" r="2.5"/><path d="M8.2 10.8l7.6-4.4M8.2 13.2l7.6 4.4"/>',
  calc: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 7h8M8 11h2M12 11h2M16 11h0M8 15h2M12 15h2M8 18h2M12 18h4"/>',
  link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
  spark: '<path d="M12 3l2 5.5L19.5 10 14 12l-2 5.5L10 12 4.5 10 10 8.5z"/>',
  shield: '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M9 12l2 2 4-4"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/>',
  close: '<path d="M6 6l12 12M18 6L6 18"/>',
  check: '<path d="M5 12l5 5 9-10"/>',
  doc: '<path d="M7 3h7l5 5v13H7z"/><path d="M14 3v5h5M10 13h6M10 17h6"/>',
  chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
  play: '<path d="M7 4l13 8-13 8z"/>',
  layers: '<path d="M12 3l9 5-9 5-9-5z"/><path d="M3 13l9 5 9-5"/>',
  locate: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/><circle cx="12" cy="12" r="7"/>',
  edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/>',
  trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
};

export function icon(name, size = 22) {
  return `<svg class="ico" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] || ''}</svg>`;
}

const ART = {
  hoodie: (c, d) => `<path d="M40 22c4-8 36-8 40 0l18 10-8 18-8-4v40H38V46l-8 4-8-18z" fill="${c}"/><path d="M48 22c2 10 22 10 24 0" fill="none" stroke="${d}" stroke-width="3"/><rect x="48" y="60" width="24" height="12" rx="4" fill="${d}" opacity=".35"/><path d="M56 30v12M64 30v12" stroke="#fff" stroke-width="2"/>`,
  jacket: (c, d) => `<path d="M42 20h36l20 12-8 20-8-4v38H38V48l-8 4-8-20z" fill="${c}"/><path d="M38 40h44M38 52h44M38 64h44M38 76h44" stroke="${d}" stroke-width="2.5" opacity=".5"/><path d="M60 20v66" stroke="${d}" stroke-width="3"/>`,
  vest: (c, d) => `<path d="M44 18l8 6h16l8-6 10 10v58H34V28z" fill="${c}"/><path d="M34 44h52M34 58h52M34 72h52" stroke="${d}" stroke-width="2.5" opacity=".5"/><path d="M60 24v62" stroke="${d}" stroke-width="3"/>`,
  thermal: (c, d) => `<path d="M30 16h24l12 8-5 12-5-3v25H30V33l-5 3-5-12z" fill="${c}"/><path d="M72 30h24v20l-4 38h-7l-1-30-1 30h-7l-4-38z" fill="${d}" opacity=".75"/>`,
  blanket: (c, d) => `<rect x="24" y="30" width="72" height="44" rx="10" fill="${c}"/><rect x="24" y="52" width="72" height="22" rx="10" fill="${d}" opacity=".45"/><path d="M60 30v44" stroke="#fff" stroke-width="5"/><path d="M50 26c5 6 15 6 20 0" stroke="#fff" stroke-width="4" fill="none"/>`,
  mug: (c, d) => `<rect x="26" y="34" width="34" height="40" rx="6" fill="${c}"/><path d="M60 42h6a8 8 0 0 1 0 16h-6" stroke="${c}" stroke-width="5" fill="none"/><path d="M76 24h14v34l12 10a8 8 0 0 1-10 12L76 70z" fill="${d}"/><path d="M76 34h14" stroke="#fff" stroke-width="3"/>`,
  gloves: (c, d) => `<path d="M30 40c0-8 4-12 7-12s4 4 4 4v-6c0-3 6-3 6 0v4c0-3 6-3 6 0v22c0 10-4 18-12 18s-11-8-11-16z" fill="${c}"/><path d="M68 40c0-8 4-12 7-12s4 4 4 4v-6c0-3 6-3 6 0v4c0-3 6-3 6 0v22c0 10-4 18-12 18s-11-8-11-16z" fill="${d}"/><path d="M33 70h18M71 70h18" stroke="#fff" stroke-width="3"/>`,
  lights: (c, d) => `<path d="M18 20h84" stroke="${d}" stroke-width="3"/>${[24, 40, 56, 72, 88].map((x, i) => `<path d="M${x} 20v${46 + (i % 2) * 10}" stroke="${d}" stroke-width="1.5"/>${[30, 44, 58].map((y) => `<circle cx="${x}" cy="${y + (i % 2) * 5}" r="4" fill="${c}"/>`).join('')}`).join('')}`,
  gift: (c, d) => `<rect x="30" y="40" width="60" height="44" rx="4" fill="${c}"/><rect x="26" y="32" width="68" height="12" rx="3" fill="${d}"/><path d="M60 32v52" stroke="#fff" stroke-width="6"/><path d="M60 32c-6-12-20-12-18-2s18 2 18 2c6-12 20-12 18-2s-18 2-18 2" fill="none" stroke="${d}" stroke-width="4"/>`,
};

export function illustration(product, cls = '') {
  const h = product.hue ?? 160;
  const bg = `hsl(${h} 45% 94%)`;
  const c = `hsl(${h} 45% 42%)`;
  const d = `hsl(${(h + 25) % 360} 40% 28%)`;
  const art = (ART[product.icon] || ART.gift)(c, d);
  return `<figure class="illus ${cls}" style="background:${bg}"><svg viewBox="0 0 120 100" role="img" aria-label="Ilustración de ${esc(product.name)}">${art}</svg><figcaption>Ilustración · no es foto del producto</figcaption></figure>`;
}

export function categoryArt(iconName, hue) {
  return illustration({ icon: iconName, hue, name: iconName }, 'mini');
}

export function emptyState(title, text, actionHtml = '') {
  return `<div class="empty">${icon('info', 28)}<strong>${esc(title)}</strong><p>${esc(text)}</p>${actionHtml}</div>`;
}

export function toast(message) {
  const host = document.getElementById('toast');
  if (!host) return;
  host.textContent = message;
  host.classList.add('show');
  clearTimeout(toast.t);
  toast.t = setTimeout(() => host.classList.remove('show'), 2600);
}
