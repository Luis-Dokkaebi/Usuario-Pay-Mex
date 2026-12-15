// Despliega a Vercel vía REST API (sin CLI). Requiere VERCEL_TOKEN en el entorno.
// Uso: VERCEL_TOKEN=... node scripts/deploy-vercel.mjs [--prod]
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

const ROOT = new URL('..', import.meta.url).pathname;
const NAME = process.env.VERCEL_PROJECT || 'pay-mex-user';
const token = process.env.VERCEL_TOKEN;
if (!token) throw new Error('Falta VERCEL_TOKEN');

const walk = (dir) => readdirSync(dir).flatMap((f) => {
  const p = join(dir, f);
  return statSync(p).isDirectory() ? walk(p) : [p];
});
const paths = [...walk(join(ROOT, 'public')), join(ROOT, 'api/config.js'), join(ROOT, 'vercel.json'), join(ROOT, 'package.json')];
const files = paths.map((p) => ({ file: relative(ROOT, p), data: readFileSync(p).toString('base64'), encoding: 'base64' }));

const body = {
  name: NAME,
  files,
  target: process.argv.includes('--prod') ? 'production' : undefined,
  projectSettings: { framework: null, buildCommand: '', installCommand: '', outputDirectory: 'public' },
};
if (process.argv.includes('--dry-run')) {
  // Escribe el cuerpo para enviarlo con curl (útil detrás de un proxy que inyecta credenciales).
  process.stdout.write(JSON.stringify(body));
  process.exit(0);
}
const res = await fetch('https://api.vercel.com/v13/deployments?skipAutoDetectionConfirmation=1', {
  method: 'POST',
  headers: { ...(token === 'proxy' ? {} : { Authorization: `Bearer ${token}` }), 'Content-Type': 'application/json' },
  body: JSON.stringify(body),
});
const json = await res.json();
if (!res.ok) { process.stderr.write(`${res.status} ${JSON.stringify(json.error || json)}\n`); process.exit(1); }
process.stdout.write(`${JSON.stringify({ id: json.id, url: json.url, readyState: json.readyState, alias: json.alias, files: files.length })}\n`);
