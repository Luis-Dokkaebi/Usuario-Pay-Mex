# Auditoría de los sitios existentes y matriz de reutilización

Fecha de inspección: 2026-12-08. Método: navegación con Playwright (emulación móvil), lectura del texto
renderizado, inventario de controles, errores de consola y bundles JS públicos.

## Alcance y limitaciones

| Sitio | Proyecto Vercel | Repositorio | Acceso al código fuente |
|---|---|---|---|
| https://pay-mex-swarm.vercel.app | `pay-mex-swarm` | `Pay-Mex-deep-supplier` (GitHub) | **No**: fuera del alcance GitHub de esta sesión. Solo bundle público. |
| https://pay-mex-tendencias.vercel.app/ | `pay-mex-tendencias` (Vite) | `Pay-Mex-Tendencias-` (GitHub) | **No**: mismo motivo. Solo bundle público. |
| https://pay-mex-tendencias.vercel.app/video.html | `pay-mex-tendencias` | ídem | **No**. |

Consecuencia: no se copió código de esos repositorios. Se reutilizaron **conceptos, textos de honestidad,
taxonomía de 33 agentes y estructura de flujo**, reimplementados aquí. Para integrar código real, dar acceso
a esos repositorios (agregar a la sesión de Claude Code) y repetir esta auditoría.

Hallazgos técnicos:

- `video.html`: `404` en `/brand/paymex-logo.svg` (logo original faltante) y desborde horizontal (scrollWidth 436 en viewport 390).
- `pay-mex-tendencias`: sin errores de consola; 39 controles; conectores (YouTube, Banxico, Shopify, WooCommerce, Magento) declarados "requieren credenciales: ninguno verificado".
- `pay-mex-swarm`: etiqueta "SIMULACIÓN" visible; cobertura de radar 5/32 con datos ficticios; motores de cálculo locales deterministas.
- Ninguno de los tres usa el logo original del usuario.
- Referencia visual del teléfono (`1000211572.jpg`) **no fue entregada**; se diseñó con base en las reglas del documento.

## Matriz de funcionalidades

| # | Origen | Función | Estado real en origen | Destino en app unificada | Cambios necesarios / hechos | Prueba de aceptación |
|---|---|---|---|---|---|---|
| 1 | swarm `#/resumen` | Flujo de 11 pasos señal→aprendizaje | Texto + simulación | `#/como-funciona` (7 pasos de análisis) | Lenguaje simple, sin jerga técnica | E2E: ruta carga, sin desborde |
| 2 | swarm `#/radar` | Cartograma de 32 entidades | SIMULACIÓN, datos ficticios en 5/32 | Módulo geo en Inicio y Tendencias | Sin datos inventados: "Distribución geográfica no disponible"; ejemplo DEMO solo con interruptor explícito | E2E: módulo visible, etiqueta DEMO al activar |
| 3 | swarm `#/producto` | Ficha de producto + costo puesto | Motor local, producto ficticio | `#/producto/:id`, `#/analisis/:id` | Costo puesto desglosado, rango de margen, todo ESTIMADO | Unit: `cost.test.js` |
| 4 | swarm `#/control` | Control de transacción | SIMULACIÓN | `#/pedidos/:id` timeline de 8 etapas | Etiqueta "DEMO — datos ilustrativos" | E2E: pedido DEMO-0001 abre |
| 5 | swarm `#/agentes` + tendencias "Agentes (33)" | 33 agentes en capas | Visual 3D/lista, DEMO | Indicador simple en Inicio + `#/enjambre` avanzado | Etiqueta SIMULACIÓN; agentes sociales terminan BLOQUEADO por falta de fuente | E2E: enjambre ejecuta, muestra bloqueos |
| 6 | swarm `#/gobernanza` | Aprobación humana, no-custodia | Texto | Perfil + recomendación | "Ninguna compra sin autorización explícita"; Pay Mex no es banco | Revisión de textos |
| 7 | swarm `#/usuario` | Vista de usuario móvil | Prototipo mínimo | **Toda la app** (es la experiencia principal) | Reescrita mobile-first 360px, safe areas, toques ≥ 44px | E2E: 3 viewports HONOR, áreas táctiles |
| 8 | swarm `#/investigacion` | Hallazgos de investigación | Texto | `#/inversionistas` paso "hipótesis/roadmap" | Separación implementado/piloto/demo/roadmap/hipótesis | E2E: recorrido 7 pasos |
| 9 | tendencias "Tendencias" | Productos en tendencia | DEMO | `#/tendencias` | Sin publicaciones ni métricas inventadas; "FUENTE NO DISPONIBLE" + enlaces de búsqueda pública | E2E: hoja de publicación muestra FUENTE NO DISPONIBLE |
| 10 | tendencias "Influencers" | Top creadores | DEMO con nombres ficticios | **No migrado** | Sin API oficial no se muestran creadores ni datos personales | — |
| 11 | tendencias "Proveedores" | Comparación de proveedores | DEMO | `#/comprar` comparación | 3 proveedores DEMO, lead time y precio | Unit: `recommend.test.js` |
| 12 | tendencias "Costo y rentabilidad" | Calculadora | DEMO | `#/comprar` calculadora | Ruta marítima/aérea/nacional, IGI, DTA, IVA, agente aduanal | Unit + E2E cotización |
| 13 | tendencias "Pagos y logística" | Pagos BTC/stablecoins | No implementado | Roadmap en recorrido inversionista | No se ofrece pago; no custodia | Revisión de textos |
| 14 | tendencias "Recorrido" | Tour | DEMO | `#/inversionistas` (7 pasos) | Estado explícito por bloque | E2E |
| 15 | tendencias Objetivo + Ejecutar | Orquestación por objetivo | DEMO | `#/enjambre` | Simulación etiquetada | E2E |
| 16 | `video.html` | Video narrado 117 s | Interfaz real, datos DEMO; logo roto (404) | Video de evidencia `docs/evidencia/video/` | Grabación real de la app desplegada en emulación HONOR | Archivo `.webm` generado |
| 17 | Logo adjunto | Marca | No usado en ningún sitio | Barra superior, PWA, íconos | Archivo original byte a byte (sha256 verificado); variantes solo por CSS | E2E + hash en producción |
| 18 | Foto adjunta | Perfil | — | Avatar en `#/perfil` | Sin edición | Visual |

## Funciones nuevas (no existían)

- Selector de estado/ciudad con indicador manual/aproximada/autorizada; geolocalización solo tras botón explícito y reducida a estado (coordenadas descartadas).
- Recomendación COMPRAR / ESPERAR / NEGOCIAR / CAMBIAR PROVEEDOR / CAMBIAR CANTIDAD / NO COMPRAR con evidencia, riesgos, "cambia si…", confianza y vencimiento.
- Persistencia: Supabase con RLS (cuando se configure) o almacenamiento local.
- Esquema Supabase con migración, RLS, seed DEMO y pruebas RLS.
