// Datos de la experiencia Pay Mex.
// REGLA: todo lo que no proviene de una fuente verificada se marca DEMO, ESTIMADO,
// PENDIENTE o NO DISPONIBLE. No hay publicaciones, comentarios, creadores ni
// distribuciones geográficas reales en este archivo.

export const DATA_AS_OF = '2026-12-08';

export const STATUS = {
  VERIFICADO: { label: 'VERIFICADO', tone: 'ok', help: 'Evidencia comprobada y vigente.' },
  OBSERVADO: { label: 'OBSERVADO', tone: 'info', help: 'Dato visible en fuente, sin confirmar conversión.' },
  ESTIMADO: { label: 'ESTIMADO', tone: 'warn', help: 'Cálculo basado en supuestos.' },
  DEMO: { label: 'DEMO', tone: 'demo', help: 'Dato ficticio de demostración.' },
  PENDIENTE: { label: 'PENDIENTE', tone: 'muted', help: 'Requiere integración o verificación.' },
  NO_DISPONIBLE: { label: 'NO DISPONIBLE', tone: 'off', help: 'Fuente no accesible.' },
  SIMULACION: { label: 'SIMULACIÓN', tone: 'demo', help: 'Actividad simulada; no son eventos reales.' },
};

export const TREND_LABELS = {
  emergente: { label: 'Emergente', tone: 'info' },
  creciendo: { label: 'Creciendo', tone: 'ok' },
  estable: { label: 'Estable', tone: 'muted' },
  saturada: { label: 'Saturada', tone: 'bad' },
};

export const CATEGORIES = [
  { id: 'sudaderas', name: 'Sudaderas y ropa para frío', icon: 'hoodie' },
  { id: 'chamarras', name: 'Chamarras y prendas de temporada', icon: 'jacket' },
  { id: 'termica', name: 'Abrigos, chalecos y ropa térmica', icon: 'vest' },
  { id: 'navidad', name: 'Regalos de Navidad', icon: 'gift' },
  { id: 'accesorios', name: 'Accesorios de temporada', icon: 'gloves' },
];

// Fuentes sociales: ninguna conexión autorizada existe todavía.
export const SOURCES = [
  { id: 'tiktok', name: 'TikTok', status: 'NO_DISPONIBLE', note: 'Requiere API oficial (Research API / Display API) y aprobación. Sin scraping.' },
  { id: 'instagram', name: 'Instagram', status: 'NO_DISPONIBLE', note: 'Requiere Instagram Graph API con cuenta Business/Creator autorizada.' },
  { id: 'facebook', name: 'Facebook', status: 'NO_DISPONIBLE', note: 'Requiere Meta Content Library / Graph API con permisos aprobados.' },
  { id: 'marketplaces', name: 'Catálogos / marketplaces', status: 'PENDIENTE', note: 'Conectores Shopify/WooCommerce/Magento preparados en el proyecto Tendencias; sin credenciales.' },
  { id: 'propios', name: 'Datos propios Pay Mex', status: 'PENDIENTE', note: 'Se generan con cotizaciones y pedidos reales; aún no hay operaciones.' },
];

// Enlaces de búsqueda pública: son búsquedas reales en cada plataforma, NO publicaciones
// específicas. Se muestran como "Buscar en…" para no presentarlos como evidencia.
export function searchLinks(query) {
  const q = encodeURIComponent(query);
  const tag = encodeURIComponent(query.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]/g, ''));
  return [
    { platform: 'TikTok', url: `https://www.tiktok.com/search?q=${q}` },
    { platform: 'Instagram', url: `https://www.instagram.com/explore/tags/${tag}/` },
    { platform: 'Facebook', url: `https://www.facebook.com/search/top?q=${q}` },
  ];
}

const SEASON_END = '2026-12-24';

export const PRODUCTS = [
  {
    id: 'sudadera-termica', name: 'Sudadera térmica con capucha', variant: 'Interior afelpado · tallas CH–XG · 4 colores',
    category: 'sudaderas', icon: 'hoodie', hue: 160, trend: 'creciendo', searchQuery: 'sudadera térmica',
    description: 'Sudadera de algodón/poliéster con interior afelpado para frío moderado. Producto de temporada con alta rotación en tiendas de ropa y bazares.',
    refPrice: { amount: 399, currency: 'MXN', date: DATA_AS_OF, status: 'DEMO', source: 'Precio ilustrativo de anaquel' },
    signalState: 'CHIH', signalCity: 'Chihuahua', confidence: 'baja', coverage: 0,
    saturation: 'media', seasonEnds: '2027-02-15', seasonality: 'Pico nov–ene; cae con temperaturas >20 °C.',
    hsNote: 'Prenda de punto (cap. 61). Fracción exacta por confirmar con agente aduanal.',
    unitCostUsd: 6.4, moq: 300, igiPct: 25, weightKg: 0.55, retailMxn: 399,
  },
  {
    id: 'sudadera-oversize', name: 'Sudadera oversize básica', variant: 'Cuello redondo · 6 colores',
    category: 'sudaderas', icon: 'hoodie', hue: 30, trend: 'saturada', searchQuery: 'sudadera oversize',
    description: 'Básico de alta demanda y alta competencia. Margen sensible a precio y a diferenciación (estampado, color, tela).',
    refPrice: { amount: 299, currency: 'MXN', date: DATA_AS_OF, status: 'DEMO', source: 'Precio ilustrativo de anaquel' },
    signalState: 'CDMX', signalCity: 'Ciudad de México', confidence: 'baja', coverage: 0,
    saturation: 'alta', seasonEnds: '2027-03-01', seasonality: 'Demanda todo el año; refuerzo en invierno.',
    hsNote: 'Prenda de punto (cap. 61). Fracción por confirmar.',
    unitCostUsd: 4.9, moq: 500, igiPct: 25, weightKg: 0.5, retailMxn: 299,
  },
  {
    id: 'chamarra-puffer', name: 'Chamarra puffer ligera', variant: 'Relleno sintético · plegable · CH–XG',
    category: 'chamarras', icon: 'jacket', hue: 210, trend: 'creciendo', searchQuery: 'chamarra puffer',
    description: 'Chamarra acolchada ligera que se guarda en su bolsa. Útil para frío urbano y viajes.',
    refPrice: { amount: 849, currency: 'MXN', date: DATA_AS_OF, status: 'DEMO', source: 'Precio ilustrativo de anaquel' },
    signalState: 'NL', signalCity: 'Monterrey', confidence: 'baja', coverage: 0,
    saturation: 'media', seasonEnds: '2027-02-01', seasonality: 'Pico dic–ene.',
    hsNote: 'Prenda exterior (cap. 62). Fracción por confirmar.',
    unitCostUsd: 14.5, moq: 200, igiPct: 25, weightKg: 0.7, retailMxn: 849,
  },
  {
    id: 'chaleco-acolchado', name: 'Chaleco acolchado', variant: 'Unisex · 3 colores',
    category: 'termica', icon: 'vest', hue: 140, trend: 'estable', searchQuery: 'chaleco acolchado',
    description: 'Prenda de capa intermedia. Demanda estable en ciudades con mañanas frías.',
    refPrice: { amount: 549, currency: 'MXN', date: DATA_AS_OF, status: 'DEMO', source: 'Precio ilustrativo de anaquel' },
    signalState: 'PUE', signalCity: 'Puebla', confidence: 'baja', coverage: 0,
    saturation: 'baja', seasonEnds: '2027-02-15', seasonality: 'Nov–feb.',
    hsNote: 'Prenda exterior (cap. 62). Fracción por confirmar.',
    unitCostUsd: 9.8, moq: 200, igiPct: 25, weightKg: 0.45, retailMxn: 549,
  },
  {
    id: 'set-termico', name: 'Set térmico primera capa', variant: 'Playera manga larga + leggings',
    category: 'termica', icon: 'thermal', hue: 260, trend: 'emergente', searchQuery: 'ropa térmica',
    description: 'Ropa interior térmica para frío intenso. Buen ticket como regalo y para viaje a montaña.',
    refPrice: { amount: 459, currency: 'MXN', date: DATA_AS_OF, status: 'DEMO', source: 'Precio ilustrativo de anaquel' },
    signalState: 'CHIH', signalCity: 'Ciudad Juárez', confidence: 'baja', coverage: 0,
    saturation: 'baja', seasonEnds: '2027-02-01', seasonality: 'Dic–ene; depende de frentes fríos.',
    hsNote: 'Prenda de punto (cap. 61). Fracción por confirmar.',
    unitCostUsd: 5.6, moq: 300, igiPct: 25, weightKg: 0.3, retailMxn: 459,
  },
  {
    id: 'manta-sherpa', name: 'Manta sherpa doble vista', variant: '130 × 160 cm · empaque de regalo',
    category: 'navidad', icon: 'blanket', hue: 0, trend: 'creciendo', searchQuery: 'cobija sherpa',
    description: 'Cobija suave con reverso sherpa. Regalo navideño de precio medio, fácil de empaquetar.',
    refPrice: { amount: 499, currency: 'MXN', date: DATA_AS_OF, status: 'DEMO', source: 'Precio ilustrativo de anaquel' },
    signalState: 'JAL', signalCity: 'Guadalajara', confidence: 'baja', coverage: 0,
    saturation: 'media', seasonEnds: SEASON_END, seasonality: 'Navidad; demanda cae después del 24 de diciembre.',
    hsNote: 'Mantas (cap. 63). Fracción por confirmar.',
    unitCostUsd: 7.2, moq: 300, igiPct: 25, weightKg: 1.1, retailMxn: 499,
  },
  {
    id: 'kit-taza-calcetines', name: 'Kit taza + calcetines navideños', variant: 'Caja regalo · motivos de temporada',
    category: 'navidad', icon: 'mug', hue: 350, trend: 'emergente', searchQuery: 'regalos navidad',
    description: 'Regalo de intercambio de bajo precio. Empaque listo para vender en diciembre.',
    refPrice: { amount: 229, currency: 'MXN', date: DATA_AS_OF, status: 'DEMO', source: 'Precio ilustrativo de anaquel' },
    signalState: 'MEX', signalCity: 'Toluca', confidence: 'baja', coverage: 0,
    saturation: 'media', seasonEnds: SEASON_END, seasonality: 'Intercambios navideños; ventana muy corta.',
    hsNote: 'Kit mixto (cerámica + textil). Clasificación por confirmar.',
    unitCostUsd: 3.1, moq: 500, igiPct: 20, weightKg: 0.6, retailMxn: 229,
  },
  {
    id: 'guantes-tactiles', name: 'Guantes tejidos táctiles', variant: 'Yema conductiva · talla única',
    category: 'accesorios', icon: 'gloves', hue: 45, trend: 'estable', searchQuery: 'guantes táctiles',
    description: 'Guantes que permiten usar el celular sin quitárselos. Producto de impulso en caja.',
    refPrice: { amount: 149, currency: 'MXN', date: DATA_AS_OF, status: 'DEMO', source: 'Precio ilustrativo de anaquel' },
    signalState: 'SON', signalCity: 'Hermosillo', confidence: 'baja', coverage: 0,
    saturation: 'alta', seasonEnds: '2027-02-01', seasonality: 'Dic–ene.',
    hsNote: 'Guantes de punto (cap. 61). Fracción por confirmar.',
    unitCostUsd: 1.2, moq: 1000, igiPct: 25, weightKg: 0.08, retailMxn: 149,
  },
  {
    id: 'luces-led-cortina', name: 'Luces LED tipo cortina', variant: '3 × 3 m · USB · 8 modos',
    category: 'navidad', icon: 'lights', hue: 50, trend: 'saturada', searchQuery: 'luces led navidad',
    description: 'Decoración navideña muy competida. Requiere revisar NOM eléctrica antes de importar.',
    refPrice: { amount: 189, currency: 'MXN', date: DATA_AS_OF, status: 'DEMO', source: 'Precio ilustrativo de anaquel' },
    signalState: 'VER', signalCity: 'Veracruz', confidence: 'baja', coverage: 0,
    saturation: 'alta', seasonEnds: SEASON_END, seasonality: 'Nov–dic.',
    hsNote: 'Aparato eléctrico: posible NOM obligatoria. Verificar antes de cotizar.',
    unitCostUsd: 2.3, moq: 500, igiPct: 15, weightKg: 0.35, retailMxn: 189,
  },
];

export function productById(id) {
  return PRODUCTS.find((p) => p.id === id) || null;
}

// Proveedores ficticios. Ningún proveedor ha sido verificado (KYC pendiente).
export const SUPPLIERS = [
  { id: 'sup-a', name: 'Proveedor Demo A', country: 'China', region: 'Guangdong', verification: 'PENDIENTE', priceFactor: 1.0, leadDays: 25, reliability: 0.8, route: 'maritimo' },
  { id: 'sup-b', name: 'Proveedor Demo B', country: 'China', region: 'Zhejiang', verification: 'PENDIENTE', priceFactor: 0.92, leadDays: 32, reliability: 0.7, route: 'maritimo' },
  { id: 'sup-c', name: 'Proveedor Demo C', country: 'México', region: 'Jalisco', verification: 'PENDIENTE', priceFactor: 1.9, leadDays: 7, reliability: 0.85, route: 'nacional' },
];

export function supplierById(id) {
  return SUPPLIERS.find((s) => s.id === id) || null;
}

export const STATES = [
  { code: 'BC', name: 'Baja California', cities: ['Tijuana', 'Mexicali', 'Ensenada'], lat: 32.5, lng: -116.2, gx: 0, gy: 0 },
  { code: 'SON', name: 'Sonora', cities: ['Hermosillo', 'Ciudad Obregón', 'Nogales'], lat: 29.1, lng: -110.9, gx: 1, gy: 0 },
  { code: 'CHIH', name: 'Chihuahua', cities: ['Chihuahua', 'Ciudad Juárez', 'Delicias'], lat: 28.6, lng: -106.1, gx: 2, gy: 0 },
  { code: 'COAH', name: 'Coahuila', cities: ['Saltillo', 'Torreón', 'Monclova'], lat: 26.5, lng: -101.6, gx: 3, gy: 0 },
  { code: 'NL', name: 'Nuevo León', cities: ['Monterrey', 'San Pedro Garza García', 'Apodaca'], lat: 25.7, lng: -100.3, gx: 4, gy: 0 },
  { code: 'BCS', name: 'Baja California Sur', cities: ['La Paz', 'Los Cabos'], lat: 24.1, lng: -110.3, gx: 0, gy: 1 },
  { code: 'SIN', name: 'Sinaloa', cities: ['Culiacán', 'Mazatlán', 'Los Mochis'], lat: 24.8, lng: -107.4, gx: 1, gy: 1 },
  { code: 'DGO', name: 'Durango', cities: ['Durango', 'Gómez Palacio'], lat: 24.0, lng: -104.7, gx: 2, gy: 1 },
  { code: 'ZAC', name: 'Zacatecas', cities: ['Zacatecas', 'Fresnillo'], lat: 22.8, lng: -102.6, gx: 3, gy: 1 },
  { code: 'SLP', name: 'San Luis Potosí', cities: ['San Luis Potosí', 'Ciudad Valles'], lat: 22.2, lng: -101.0, gx: 4, gy: 1 },
  { code: 'TAMS', name: 'Tamaulipas', cities: ['Reynosa', 'Matamoros', 'Tampico', 'Ciudad Victoria'], lat: 24.3, lng: -98.6, gx: 5, gy: 1 },
  { code: 'NAY', name: 'Nayarit', cities: ['Tepic', 'Bahía de Banderas'], lat: 21.5, lng: -104.9, gx: 1, gy: 2 },
  { code: 'AGS', name: 'Aguascalientes', cities: ['Aguascalientes'], lat: 21.9, lng: -102.3, gx: 2, gy: 2 },
  { code: 'GTO', name: 'Guanajuato', cities: ['León', 'Irapuato', 'Celaya', 'Guanajuato'], lat: 21.0, lng: -101.3, gx: 3, gy: 2 },
  { code: 'QRO', name: 'Querétaro', cities: ['Querétaro', 'San Juan del Río'], lat: 20.6, lng: -100.4, gx: 4, gy: 2 },
  { code: 'HGO', name: 'Hidalgo', cities: ['Pachuca', 'Tulancingo'], lat: 20.1, lng: -98.8, gx: 5, gy: 2 },
  { code: 'VER', name: 'Veracruz', cities: ['Veracruz', 'Xalapa', 'Coatzacoalcos'], lat: 19.2, lng: -96.6, gx: 6, gy: 2 },
  { code: 'YUC', name: 'Yucatán', cities: ['Mérida', 'Valladolid'], lat: 20.97, lng: -89.6, gx: 9, gy: 2 },
  { code: 'JAL', name: 'Jalisco', cities: ['Guadalajara', 'Zapopan', 'Puerto Vallarta'], lat: 20.67, lng: -103.35, gx: 1, gy: 3 },
  { code: 'MICH', name: 'Michoacán', cities: ['Morelia', 'Uruapan'], lat: 19.7, lng: -101.2, gx: 2, gy: 3 },
  { code: 'MEX', name: 'Estado de México', cities: ['Toluca', 'Ecatepec', 'Naucalpan', 'Nezahualcóyotl'], lat: 19.35, lng: -99.6, gx: 3, gy: 3 },
  { code: 'CDMX', name: 'Ciudad de México', cities: ['Ciudad de México'], lat: 19.43, lng: -99.13, gx: 4, gy: 3 },
  { code: 'TLAX', name: 'Tlaxcala', cities: ['Tlaxcala', 'Apizaco'], lat: 19.32, lng: -98.24, gx: 5, gy: 3 },
  { code: 'PUE', name: 'Puebla', cities: ['Puebla', 'Tehuacán'], lat: 19.04, lng: -98.2, gx: 6, gy: 3 },
  { code: 'TAB', name: 'Tabasco', cities: ['Villahermosa'], lat: 17.99, lng: -92.93, gx: 7, gy: 3 },
  { code: 'CAMP', name: 'Campeche', cities: ['Campeche', 'Ciudad del Carmen'], lat: 19.85, lng: -90.53, gx: 8, gy: 3 },
  { code: 'QROO', name: 'Quintana Roo', cities: ['Cancún', 'Playa del Carmen', 'Chetumal'], lat: 20.0, lng: -87.5, gx: 9, gy: 3 },
  { code: 'COL', name: 'Colima', cities: ['Colima', 'Manzanillo'], lat: 19.24, lng: -103.72, gx: 1, gy: 4 },
  { code: 'GRO', name: 'Guerrero', cities: ['Acapulco', 'Chilpancingo'], lat: 17.4, lng: -99.6, gx: 3, gy: 4 },
  { code: 'MOR', name: 'Morelos', cities: ['Cuernavaca', 'Cuautla'], lat: 18.92, lng: -99.23, gx: 4, gy: 4 },
  { code: 'OAX', name: 'Oaxaca', cities: ['Oaxaca', 'Salina Cruz'], lat: 17.07, lng: -96.73, gx: 5, gy: 4 },
  { code: 'CHIS', name: 'Chiapas', cities: ['Tuxtla Gutiérrez', 'Tapachula', 'San Cristóbal de las Casas'], lat: 16.75, lng: -93.12, gx: 7, gy: 4 },
];

export function stateByCode(code) {
  return STATES.find((s) => s.code === code) || null;
}

// Distribución ILUSTRATIVA para enseñar cómo se verá el módulo cuando exista una fuente
// lícita con geografía. Solo se muestra al activar "Ver ejemplo DEMO".
export const DEMO_GEO_EXAMPLE = {
  sampleSize: 120, periodStart: '2026-11-24', periodEnd: '2026-12-07',
  method: 'Ejemplo ficticio: encuesta voluntaria in-app con estado declarado por la persona.',
  distribution: { CHIH: 22, NL: 16, CDMX: 14, MEX: 11, COAH: 9, SON: 8, DGO: 6, ZAC: 5, PUE: 5, JAL: 4 },
};

// 33 agentes tomados del catálogo del proyecto Pay Mex Tendencias (AG-00 a AG-32).
export const AGENT_LAYERS = [
  { id: 'CORE', name: 'Núcleo · Meta-orquestador' },
  { id: 'A', name: 'Capa A · Detección de mercado' },
  { id: 'B', name: 'Capa B · Influencers y comentarios' },
  { id: 'C', name: 'Capa C · Producto y pronóstico' },
  { id: 'D', name: 'Capa D · Proveedores' },
  { id: 'E', name: 'Capa E · Comercio y entrega' },
  { id: 'F', name: 'Capa F · Gobernanza y aprendizaje' },
];

export const AGENTS = [
  ['AG-00', 'CORE', 'Meta-Orchestrator', 'Descompone el objetivo, asigna agentes y consolida resultados.'],
  ['AG-01', 'A', 'Social Listening Connector', 'Conecta fuentes permitidas y normaliza datos.'],
  ['AG-02', 'A', 'TikTok Trend Analyst', 'Analiza señales disponibles de TikTok.'],
  ['AG-03', 'A', 'Instagram Trend Analyst', 'Analiza Reels, hashtags y comentarios autorizados.'],
  ['AG-04', 'A', 'Facebook & Community Analyst', 'Analiza conversaciones accesibles legalmente.'],
  ['AG-05', 'A', 'YouTube & Video Commerce Analyst', 'Analiza reseñas y unboxings disponibles.'],
  ['AG-06', 'A', 'Marketplace Demand Analyst', 'Rankings, reseñas y precios con acceso autorizado.'],
  ['AG-07', 'A', 'Search Intent Analyst', 'Búsquedas, consultas relacionadas y estacionalidad.'],
  ['AG-08', 'A', 'Mexican Consumer Language Analyst', 'Interpreta expresiones y objeciones del consumidor mexicano.'],
  ['AG-09', 'B', 'Creator Discovery', 'Descubre creadores relevantes por categoría.'],
  ['AG-10', 'B', 'Influencer Quality Analyst', 'Evalúa calidad de audiencia sin acusaciones no probadas.'],
  ['AG-11', 'B', 'Comment Mining', 'Identifica preguntas y comentarios relevantes.'],
  ['AG-12', 'B', 'Purchase Intent Classifier', 'Clasifica intención de compra alta, media o baja.'],
  ['AG-13', 'B', 'Sentiment & Objection Analyst', 'Sentimiento, dudas, quejas y objeciones.'],
  ['AG-14', 'B', 'Viral Diffusion Analyst', 'Velocidad y diversidad de la conversación.'],
  ['AG-15', 'C', 'Product Entity Resolution', 'Productos, variantes, marcas y duplicados.'],
  ['AG-16', 'C', 'Product Trend Scoring', 'Score explicable de tendencia.'],
  ['AG-17', 'C', 'Seasonality & Event Analyst', 'Temporadas, clima y eventos.'],
  ['AG-18', 'C', 'Demand Forecasting', 'Pronóstico 7/14/30 días con incertidumbre.'],
  ['AG-19', 'C', 'Hypothesis & Thesis Generator', 'Tesis a favor y en contra con evidencias.'],
  ['AG-20', 'C', 'Product Risk & Saturation', 'Saturación, competencia y devoluciones.'],
  ['AG-21', 'D', 'Asia Supplier Discovery', 'Encuentra proveedores en mercados asiáticos.'],
  ['AG-22', 'D', 'Supplier Verification & KYC', 'Identidad, historial y documentación.'],
  ['AG-23', 'D', 'Price & MOQ Analyst', 'Precios, monedas, MOQ y condiciones.'],
  ['AG-24', 'D', 'Product Quality & Specification', 'Especificaciones, muestras y certificaciones.'],
  ['AG-25', 'D', 'Landed Cost Calculator', 'Costo puesto en México con impuestos y última milla.'],
  ['AG-26', 'E', 'Logistics Route Optimizer', 'Compara rutas, costos y tiempos.'],
  ['AG-27', 'E', 'Delivery Promise Validator', 'Bloquea promesas de plazo no sustentadas.'],
  ['AG-28', 'E', 'Store Integration Agent', 'Shopify, WooCommerce y Magento con OAuth.'],
  ['AG-29', 'E', 'Catalog & Listing Agent', 'Borradores de fichas para aprobación.'],
  ['AG-30', 'E', 'Commercial Offer & Checkout', 'Cotización y términos para aprobación.'],
  ['AG-31', 'F', 'Evidence, Compliance & Audit Sentinel', 'Verifica evidencias, permisos y cumplimiento.'],
  ['AG-32', 'F', 'Learning, Evaluation & Model Governance', 'Evalúa predicciones; no despliega sin aprobación.'],
].map(([id, layer, name, purpose]) => ({ id, layer, name, purpose }));

// Pasos amigables que ve la persona usuaria (mapeados a agentes).
export const ANALYSIS_STEPS = [
  { name: 'Investigación de tendencia', agents: ['AG-01', 'AG-02', 'AG-03', 'AG-04', 'AG-07'] },
  { name: 'Validación de producto', agents: ['AG-15', 'AG-16', 'AG-17', 'AG-20'] },
  { name: 'Evaluación de proveedor', agents: ['AG-21', 'AG-22', 'AG-23', 'AG-24'] },
  { name: 'Cálculo de costos', agents: ['AG-25'] },
  { name: 'Revisión logística', agents: ['AG-26', 'AG-27'] },
  { name: 'Verificación de datos', agents: ['AG-31'] },
  { name: 'Recomendación final', agents: ['AG-19', 'AG-00'] },
];

export const ORDER_STAGES = ['Cotización', 'Confirmación', 'Pago', 'Preparación', 'Aduana', 'Transporte', 'Última milla', 'Entregado'];

// Pedidos de demostración. Folios con prefijo DEMO-; no corresponden a operaciones reales.
export const DEMO_ORDERS = [
  {
    id: 'DEMO-0001', productId: 'sudadera-termica', supplierId: 'sup-a', quantity: 300, requestedAt: '2026-11-18',
    stageIndex: 4, stageState: 'warn', route: 'maritimo',
    alert: 'Aduana solicita ficha técnica de composición textil. Sube el documento para continuar.',
    next: 'Cargar ficha técnica del proveedor (composición y etiquetado).',
    delivered: false,
    documents: [
      { name: 'Cotización proveedor', status: 'DEMO' }, { name: 'Factura comercial', status: 'DEMO' },
      { name: 'Lista de empaque', status: 'DEMO' }, { name: 'Ficha técnica textil', status: 'PENDIENTE' },
      { name: 'Pedimento', status: 'PENDIENTE' },
    ],
    events: [
      ['2026-11-18', 'Cotización solicitada', 'done'], ['2026-11-19', 'Cotización recibida y comparada', 'done'],
      ['2026-11-20', 'Pedido confirmado por la persona usuaria', 'done'], ['2026-11-21', 'Anticipo registrado (demo, sin cobro real)', 'done'],
      ['2026-11-27', 'Mercancía lista en origen', 'done'], ['2026-12-06', 'Arribo a aduana · requiere documento', 'warn'],
    ],
  },
  {
    id: 'DEMO-0002', productId: 'manta-sherpa', supplierId: 'sup-c', quantity: 300, requestedAt: '2026-11-25',
    stageIndex: 6, stageState: 'warn', route: 'nacional',
    alert: null, next: 'Entrega estimada (no garantizada) en 1–2 días hábiles.',
    delivered: false,
    documents: [{ name: 'Cotización proveedor', status: 'DEMO' }, { name: 'Factura', status: 'DEMO' }, { name: 'Guía de paquetería', status: 'DEMO' }],
    events: [
      ['2026-11-25', 'Cotización solicitada', 'done'], ['2026-11-26', 'Pedido confirmado', 'done'],
      ['2026-11-27', 'Pago registrado (demo)', 'done'], ['2026-12-02', 'Preparado en almacén', 'done'],
      ['2026-12-04', 'En tránsito nacional', 'done'], ['2026-12-07', 'En ruta de última milla', 'warn'],
    ],
  },
  {
    id: 'DEMO-0003', productId: 'luces-led-cortina', supplierId: 'sup-b', quantity: 500, requestedAt: '2026-11-10',
    stageIndex: 4, stageState: 'bad', route: 'maritimo',
    alert: 'Bloqueo: producto eléctrico sin evidencia de cumplimiento NOM. No se libera hasta resolver.',
    next: 'Solicitar certificado NOM al proveedor o cancelar la operación.',
    delivered: false,
    documents: [{ name: 'Factura comercial', status: 'DEMO' }, { name: 'Certificado NOM', status: 'NO_DISPONIBLE' }],
    events: [
      ['2026-11-10', 'Cotización solicitada', 'done'], ['2026-11-12', 'Pedido confirmado', 'done'],
      ['2026-11-13', 'Pago registrado (demo)', 'done'], ['2026-11-20', 'Embarcado', 'done'],
      ['2026-12-03', 'Aduana: falta certificado NOM', 'bad'],
    ],
  },
  {
    id: 'DEMO-0004', productId: 'guantes-tactiles', supplierId: 'sup-a', quantity: 1000, requestedAt: '2026-10-28',
    stageIndex: 7, stageState: 'done', route: 'aereo',
    alert: null, next: 'Califica al proveedor para mejorar futuras recomendaciones.',
    delivered: true,
    documents: [{ name: 'Factura comercial', status: 'DEMO' }, { name: 'Pedimento', status: 'DEMO' }, { name: 'Acuse de entrega', status: 'DEMO' }],
    events: [
      ['2026-10-28', 'Cotización solicitada', 'done'], ['2026-10-29', 'Pedido confirmado', 'done'],
      ['2026-10-30', 'Pago registrado (demo)', 'done'], ['2026-11-04', 'Preparado', 'done'],
      ['2026-11-08', 'Despacho aduanal concluido', 'done'], ['2026-11-11', 'Transporte nacional', 'done'],
      ['2026-11-13', 'Entregado', 'done'],
    ],
  },
];

export const PRODUCT_STATUS = {
  implemented: [
    'App web responsive / PWA instalable (no es app nativa Android).',
    'Home, Tendencias, Comprar, Pedidos y Perfil con navegación inferior.',
    'Selector de estado/ciudad manual y permiso explícito de ubicación reducido a estado.',
    'Calculadora de costo puesto en México con componentes y supuestos visibles.',
    'Motor de recomendación COMPRAR / ESPERAR / NEGOCIAR / CAMBIAR / NO COMPRAR explicable.',
    'Persistencia de preferencias, guardados, cotizaciones e historial (local; Supabase al configurar).',
    'Esquema Supabase con RLS probado en PostgreSQL local.',
  ],
  pilot: ['Ninguna función en piloto con clientes todavía.'],
  demo: [
    'Productos, precios de referencia, proveedores y pedidos (marcados DEMO).',
    'Visualización del enjambre de 33 agentes (SIMULACIÓN).',
    'Ejemplo de distribución geográfica (solo al activarlo y marcado DEMO).',
  ],
  pending: [
    'Proyecto Supabase en producción (requiere URL y anon key).',
    'APIs oficiales de TikTok, Instagram y Facebook.',
    'Cotizaciones reales de proveedores y verificación KYC.',
    'Tipo de cambio oficial (Banxico) y clasificación arancelaria por agente aduanal.',
  ],
  roadmap: [
    'Ingesta de señales con APIs oficiales y encuestas voluntarias por estado.',
    'Cotizaciones reales y seguimiento logístico con eventos de transportistas.',
    'Aprendizaje de agentes con backtesting, shadow mode y versionado aprobado.',
    'Medios de pago opcionales solo con estructura legal habilitada.',
  ],
  hypothesis: [
    'Suscripción para comercios y distribuidores.',
    'Servicio de sourcing y coordinación por operación.',
    'Módulos empresariales (integración de tienda, API).',
  ],
};
