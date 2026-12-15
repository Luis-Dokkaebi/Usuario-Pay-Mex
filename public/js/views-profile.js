// Perfil: identidad, preferencias, persistencia, guardados, historial y accesos avanzados.
import { productById, stateByCode, STATUS } from './data.js';
import { esc, fmtDate, badge, icon, emptyState } from './ui.js';
import { ACTIONS } from './recommend.js';

const NAME_MAX = 40;

export async function renderProfile(ctx) {
  const p = ctx.profile;
  const st = stateByCode(p.preferred_state);
  const [saved, recs, quotes, audit] = await Promise.all([
    ctx.store.listSaved(), ctx.store.listRecommendations(), ctx.store.listQuotes(), ctx.store.listAudit(),
  ]);
  const html = `
  <section class="pad">
    <div class="profile-head">
      <img class="profile-photo" src="/assets/profile/foto-perfil.jpg" alt="Foto de perfil" width="88" height="88">
      <div>
        <h1 class="page-title">${esc(p.display_name || 'Tu perfil')}</h1>
        <p class="muted">${icon('pin', 14)} ${esc(p.preferred_city)}, ${esc(st?.name)} · ${p.location_mode === 'autorizada' ? 'autorizada (aprox. a estado)' : 'manual'}</p>
      </div>
    </div>

    <form class="form card" id="name-form">
      <label>Nombre para mostrar
        <input name="display_name" maxlength="${NAME_MAX}" autocomplete="nickname" value="${esc(p.display_name)}" placeholder="¿Cómo te llamamos?">
      </label>
      <div class="row2">
        <button class="btn primary" type="submit">Guardar</button>
        <button class="btn" type="button" data-act="location">${icon('pin', 18)} Cambiar ubicación</button>
      </div>
    </form>

    <section class="card">
      <h2>Tus datos</h2>
      <p>${ctx.store.mode === 'supabase' ? badge('VERIFICADO') : badge('PENDIENTE')} <strong>${esc(ctx.store.label)}</strong></p>
      <p class="small muted">${esc(ctx.store.detail)}</p>
    </section>

    <section class="card">
      <h2>Productos guardados (${saved.length})</h2>
      ${saved.length ? `<ul class="plain">${saved.map((s) => { const pr = productById(s.product_id); return pr ? `<li><a href="#/producto/${pr.id}">${esc(pr.name)} ${icon('chevron', 16)}</a></li>` : ''; }).join('')}</ul>`
        : emptyState('Aún no guardas productos', 'Toca el marcador en cualquier producto.')}
    </section>

    <section class="card">
      <h2>Historial de recomendaciones</h2>
      ${recs.length ? `<ul class="plain">${recs.slice(0, 10).map((r) => { const pr = productById(r.product_id); const a = ACTIONS[r.action]; return `<li><a href="#/producto/${r.product_id}"><span><strong>${esc(pr?.name || r.product_id)}</strong><small>${fmtDate(r.created_at)} · caduca ${fmtDate(r.expires_at)}</small></span><span class="badge t-${a?.tone || 'muted'}">${esc(a?.label || r.action)}</span></a></li>`; }).join('')}</ul>`
        : emptyState('Sin recomendaciones', 'Abre un producto para obtener una recomendación.')}
    </section>

    <section class="card">
      <h2>Cotizaciones solicitadas (${quotes.length})</h2>
      <a class="btn block" href="#/comprar">Ver y administrar en Comprar</a>
    </section>

    <section class="card">
      <h2>Qué significa cada etiqueta</h2>
      <ul class="legend-list">${Object.keys(STATUS).map((k) => `<li>${badge(k)}<span class="small">${esc(STATUS[k].help)}</span></li>`).join('')}</ul>
    </section>

    <nav class="menu card" aria-label="Más">
      <a href="#/como-funciona">${icon('info')}<span>Cómo funciona Pay Mex</span>${icon('chevron', 18)}</a>
      <a href="#/enjambre">${icon('layers')}<span>Cómo trabaja el enjambre (vista avanzada)</span>${icon('chevron', 18)}</a>
      <a href="#/inversionistas">${icon('chart')}<span>Experiencia para inversionistas</span>${icon('chevron', 18)}</a>
    </nav>

    <details class="card">
      <summary>Registro de actividad (${audit.length})</summary>
      <ul class="plain small">${audit.slice(0, 20).map((a) => `<li><span>${esc(a.action)}</span><small>${fmtDate(a.created_at)} · ${esc(a.detail || '')}</small></li>`).join('') || '<li>Sin actividad.</li>'}</ul>
    </details>

    <button class="btn danger block" id="reset-btn">Borrar mis datos de este dispositivo</button>
    <p class="small muted">Foto de perfil proporcionada por el titular de la cuenta.</p>
  </section>`;

  return {
    html,
    mount(root) {
      const form = root.querySelector('#name-form');
      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const name = form.display_name.value.replace(/[<>]/g, '').trim().slice(0, NAME_MAX);
        try {
          await ctx.setProfile({ display_name: name });
          ctx.toast('Perfil guardado');
          ctx.refresh();
        } catch (error) { ctx.toast(`No se pudo guardar: ${error.message}`); }
      });
      root.querySelector('#reset-btn').addEventListener('click', async () => {
        if (!confirm('¿Borrar tus preferencias, guardados, cotizaciones e historial de este dispositivo?')) return;
        await ctx.store.reset();
        location.reload();
      });
    },
  };
}
