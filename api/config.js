// Entrega al navegador SOLO la configuración pública de Supabase (URL + anon key).
// La anon key es pública por diseño; la seguridad depende de las políticas RLS.
// Nunca exponer SUPABASE_SERVICE_ROLE_KEY aquí.
const URL_RE = /^https:\/\/[a-z0-9-]+\.supabase\.co$/;

export default function handler(req, res) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ success: false, error: 'Método no permitido' });
  }
  const url = (process.env.SUPABASE_URL || '').trim().replace(/\/$/, '');
  const anon = (process.env.SUPABASE_ANON_KEY || '').trim();
  const configured = URL_RE.test(url) && anon.length > 20;
  res.setHeader('Cache-Control', 'no-store');
  return res.status(200).json({
    success: true,
    supabaseUrl: configured ? url : null,
    supabaseAnonKey: configured ? anon : null,
    status: configured ? 'configured' : 'pending',
  });
}
