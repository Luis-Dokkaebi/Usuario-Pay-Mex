// Selector de ubicación. Manual por defecto; la ubicación del dispositivo solo se pide
// tras una explicación y un toque explícito, se reduce al estado más cercano y las
// coordenadas se descartan (no se guardan ni se envían).
import { STATES, stateByCode } from './data.js';
import { esc, icon } from './ui.js';

export function nearestState(lat, lng) {
  let best = null;
  let bestD = Infinity;
  for (const s of STATES) {
    const d = (s.lat - lat) ** 2 + ((s.lng - lng) * Math.cos((lat * Math.PI) / 180)) ** 2;
    if (d < bestD) { bestD = d; best = s; }
  }
  return best;
}

function cityOptions(code, selected) {
  const st = stateByCode(code);
  return (st?.cities || []).map((c) => `<option ${c === selected ? 'selected' : ''}>${esc(c)}</option>`).join('');
}

export function openLocationSheet(ctx) {
  const p = ctx.profile || {};
  const html = `
    <h2>¿Dónde buscas oportunidades?</h2>
    <p class="muted">Elige estado y ciudad. No necesitas compartir tu ubicación precisa.</p>
    <form class="form" id="loc-form">
      <label>Estado
        <select name="state" required>${STATES.map((s) => `<option value="${s.code}" ${s.code === p.preferred_state ? 'selected' : ''}>${esc(s.name)}</option>`).join('')}</select>
      </label>
      <label>Ciudad
        <select name="city" required>${cityOptions(p.preferred_state, p.preferred_city)}</select>
      </label>
      <button class="btn primary block" type="submit">Guardar ubicación manual</button>
    </form>
    <div class="consent">
      <h3>${icon('locate', 18)} Usar la ubicación del dispositivo (opcional)</h3>
      <p class="small">Si aceptas, tu navegador te pedirá permiso. Pay Mex solo usará el <strong>estado más cercano</strong>; las coordenadas se descartan de inmediato y no se guardan.</p>
      <button class="btn block" id="geo-btn" type="button">Permitir ubicación aproximada</button>
      <p class="small muted" id="geo-msg" role="status"></p>
    </div>
    <p class="small muted">Modo actual: <strong>${p.location_mode === 'autorizada' ? 'Autorizada (aproximada a estado)' : 'Manual'}</strong></p>`;

  ctx.sheet(html, (panel) => {
    const form = panel.querySelector('#loc-form');
    form.state.addEventListener('change', () => { form.city.innerHTML = cityOptions(form.state.value); });
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const state = form.state.value;
      const city = form.city.value;
      if (!stateByCode(state) || !stateByCode(state).cities.includes(city)) return;
      await ctx.setProfile({ preferred_state: state, preferred_city: city, location_mode: 'manual', location_consent: false });
      ctx.closeSheet();
      ctx.toast('Ubicación actualizada');
      ctx.refresh();
    });
    const msg = panel.querySelector('#geo-msg');
    panel.querySelector('#geo-btn').addEventListener('click', () => {
      if (!('geolocation' in navigator)) { msg.textContent = 'Tu navegador no permite geolocalización. Usa el selector manual.'; return; }
      msg.textContent = 'Esperando tu permiso…';
      navigator.geolocation.getCurrentPosition(async (pos) => {
        const st = nearestState(pos.coords.latitude, pos.coords.longitude);
        await ctx.setProfile({ preferred_state: st.code, preferred_city: st.cities[0], location_mode: 'autorizada', location_consent: true });
        ctx.closeSheet();
        ctx.toast(`Ubicación aproximada: ${st.name}`);
        ctx.refresh();
      }, (err) => {
        msg.textContent = err.code === 1 ? 'Permiso denegado. Puedes elegir tu estado manualmente.' : 'No se pudo obtener la ubicación. Usa el selector manual.';
      }, { enableHighAccuracy: false, timeout: 10000, maximumAge: 600000 });
    });
  });
}
