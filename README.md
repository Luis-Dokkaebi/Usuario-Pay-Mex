# Usuario-Pay-Mex

Experiencia de usuario final de Pay Mex: web app móvil / PWA optimizada para HONOR (MagicOS 7.1),
desde 360 px de ancho. Producción: **https://pay-mex-user.vercel.app**

> Pay Mex no es banco ni custodia fondos. Ninguna compra ocurre sin autorización explícita del usuario.
> Todo dato no verificado está etiquetado (DEMO, ESTIMADO, SIMULACIÓN, FUENTE NO DISPONIBLE).

- Auditoría de sitios previos y matriz de reutilización: [`docs/AUDITORIA.md`](docs/AUDITORIA.md)
- Evidencia (capturas HONOR + video): [`docs/evidencia/`](docs/evidencia/)

## Portada N4

La primera pantalla es la portada **Orquestación Semántica Recursiva Autoevolutiva · Nivel 4** (`public/n4/orquestacion-n4.js`,
web component sin dependencias) con el enjambre de 33 agentes adaptado a este sitio y el panel para VC. La app sigue debajo,
sin cambios. Fuente canónica: `Luis-Dokkaebi/Pay-Mex-deep-supplier` · `n4/orquestacion-n4.js`; no editar la copia.

## Arquitectura

```
public/                 sitio estático (outputDirectory de Vercel)
  index.html            shell + manifest + service worker (red primero, caché de respaldo)
  js/app.js             router hash, barra superior, barra inferior, hojas
  js/views-*.js         pantallas: inicio, tendencias, producto/análisis, comprar, pedidos, perfil, enjambre, inversionistas
  js/data.js            catálogo DEMO, 32 estados, 33 agentes, fuentes y su estado
  js/cost.js            costo puesto (flete, seguro, IGI, DTA, IVA, agente aduanal, almacenaje, última milla)
  js/recommend.js       motor de reglas COMPRAR/ESPERAR/NEGOCIAR/CAMBIAR/NO COMPRAR
  js/store.js           repositorio: Supabase (anónimo + RLS) o localStorage
  assets/brand/         logo original (sin modificar) e íconos PWA derivados
api/config.js           función serverless: entrega URL y anon key públicas de Supabase si existen
supabase/               migración, seed DEMO, pruebas RLS
scripts/                despliegue REST a Vercel y E2E HONOR con Playwright
tests/                  pruebas unitarias (node:test)
```

Rutas: `#/`, `#/tendencias`, `#/producto/:id`, `#/analisis/:id`, `#/comprar`, `#/pedidos`, `#/pedidos/:id`,
`#/perfil`, `#/como-funciona`, `#/enjambre`, `#/inversionistas`.

## Estado real de cada parte

| Estado | Qué |
|---|---|
| Implementado | UI móvil completa, navegación, selector de ubicación (manual o geolocalización autorizada reducida a estado), calculadora de costo puesto, motor de recomendación, cotizaciones/guardados/historial (local), PWA, cabeceras de seguridad, esquema Supabase con RLS probado localmente |
| Piloto (requiere configuración) | Persistencia en Supabase: código listo, falta configurar variables en Vercel |
| DEMO | Productos, precios de referencia, proveedores, pedidos y timeline, tipo de cambio (18.5 supuesto, no Banxico), ejemplo de distribución geográfica |
| SIMULACIÓN | Enjambre de 33 agentes |
| Pendiente / no disponible | Tendencias sociales reales (TikTok, Instagram, Facebook): sin acceso a API oficial. No se hace scraping. Marketplaces y datos propios: conexión pendiente |
| Roadmap / hipótesis | Pagos, integración aduanal y logística real, aprendizaje con ventas verificadas |

## Activar Supabase

1. Crear proyecto en Supabase.
2. Aplicar `supabase/migrations/20261208000000_paymex_user_app.sql` (SQL editor o `supabase db push`).
3. Opcional: cargar `supabase/seed.sql` (datos DEMO del catálogo).
4. Authentication → Providers: habilitar **Anonymous sign-ins**.
5. En Vercel → Project Settings → Environment Variables, definir `SUPABASE_URL` y `SUPABASE_ANON_KEY` (ver `.env.example`).
6. Redesplegar. `GET /api/config` debe responder `status: "configured"`.

Nunca poner `SUPABASE_SERVICE_ROLE_KEY` en el frontend ni en este proyecto de Vercel.

## Desarrollo y pruebas

```bash
npm test                 # 23 pruebas unitarias
npm run test:rls         # pruebas RLS en PostgreSQL 16 local (requiere postgres instalado)
npm run serve            # http://localhost:4173
BASE_URL=https://pay-mex-user.vercel.app npm run e2e -- docs/evidencia
```

Resultados al 2026-12-08: unitarias 23/23, RLS todas las aserciones OK, E2E contra producción 107/107
(viewports 393x873, 360x800 y 873x393, UA Android 13 HONOR, DPR 2).

## Despliegue

```bash
VERCEL_TOKEN=<token> node scripts/deploy-vercel.mjs --prod
```

El token se lee solo del entorno; nunca se guarda en el repositorio.
