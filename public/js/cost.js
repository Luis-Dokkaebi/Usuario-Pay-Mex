// Costo puesto en México (landed cost). Funciones puras, sin efectos secundarios.
// Todas las tasas son SUPUESTOS editables: la carga fiscal real depende de la
// fracción arancelaria, el origen, el régimen y la regulación vigente.

export const DEFAULT_ASSUMPTIONS = Object.freeze({
  fxMxnPerUsd: 18.5,
  fxDate: '2026-12-08',
  fxSource: 'Supuesto DEMO (no es dato oficial de Banxico)',
  insurancePct: 0.5,
  dtaPerMille: 8,
  ivaPct: 16,
  brokerPct: 0.45,
  brokerMinMxn: 4500,
});

const ROUTES = Object.freeze({
  maritimo: { label: 'Marítimo LCL Asia → Manzanillo', usdPerKg: 1.1, minUsd: 350, storageMxn: 2500, transitDays: 30, imported: true },
  aereo: { label: 'Aéreo Asia → AICM', usdPerKg: 6.5, minUsd: 150, storageMxn: 1200, transitDays: 7, imported: true },
  nacional: { label: 'Paquetería nacional', mxnPerKg: 6, minMxn: 1500, storageMxn: 0, transitDays: 3, imported: false },
});

const LAST_MILE_MXN_PER_KG = 3;
const LAST_MILE_MIN_MXN = 900;

export function routeInfo(route) {
  const info = ROUTES[route];
  if (!info) throw new Error(`Ruta desconocida: ${route}`);
  return info;
}

export function routesFor(supplier) {
  return supplier.country === 'México' ? ['nacional'] : ['maritimo', 'aereo'];
}

const round2 = (n) => Math.round(n * 100) / 100;

function line(key, label, amount, basis, applies = true) {
  return { key, label, amount: applies ? round2(amount) : 0, basis, applies, status: 'ESTIMADO' };
}

/**
 * Calcula el costo puesto en destino.
 * @param {{ product: object, supplier: object, quantity: number, route: string, assumptions?: object }} input
 */
export function landedCost({ product, supplier, quantity, route, assumptions = DEFAULT_ASSUMPTIONS }) {
  if (!Number.isInteger(quantity) || quantity <= 0) throw new Error('La cantidad debe ser un entero positivo.');
  const a = { ...DEFAULT_ASSUMPTIONS, ...assumptions };
  if (!(a.fxMxnPerUsd > 0)) throw new Error('Tipo de cambio inválido.');
  const r = routeInfo(route);
  const unitUsd = product.unitCostUsd * supplier.priceFactor;
  const kg = product.weightKg * quantity;
  const merchandise = unitUsd * quantity * a.fxMxnPerUsd;
  const freight = r.imported
    ? Math.max(kg * r.usdPerKg, r.minUsd) * a.fxMxnPerUsd
    : Math.max(kg * r.mxnPerKg, r.minMxn);
  const insurance = (merchandise + freight) * (a.insurancePct / 100);
  const customsValue = merchandise + freight + insurance;
  const igi = r.imported ? customsValue * (product.igiPct / 100) : 0;
  const dta = r.imported ? customsValue * (a.dtaPerMille / 1000) : 0;
  const ivaBase = r.imported ? customsValue + igi + dta : merchandise;
  const iva = ivaBase * (a.ivaPct / 100);
  const broker = r.imported ? Math.max(customsValue * (a.brokerPct / 100), a.brokerMinMxn) : 0;
  const lastMile = Math.max(kg * LAST_MILE_MXN_PER_KG, LAST_MILE_MIN_MXN);

  const lines = [
    line('merchandise', 'Valor de mercancía', merchandise, `${quantity} u × US$${round2(unitUsd)} × TC ${a.fxMxnPerUsd}`),
    line('freight', 'Flete', freight, r.label),
    line('insurance', 'Seguro', insurance, `${a.insurancePct}% de mercancía + flete`),
    line('igi', 'IGI / arancel', igi, `${product.igiPct}% supuesto · ${product.hsNote}`, r.imported),
    line('dta', 'DTA', dta, `${a.dtaPerMille} al millar sobre valor en aduana (supuesto)`, r.imported),
    line('iva', 'IVA', iva, r.imported ? `${a.ivaPct}% sobre valor en aduana + IGI + DTA` : `${a.ivaPct}% sobre la compra nacional`),
    line('broker', 'Agente aduanal', broker, `${a.brokerPct}% del valor (mín. $${a.brokerMinMxn})`, r.imported),
    line('storage', 'Almacenaje', r.storageMxn, 'Tarifa supuesta por estancia corta', r.storageMxn > 0),
    line('lastMile', 'Última milla', lastMile, `${LAST_MILE_MXN_PER_KG} MXN/kg (mín. $${LAST_MILE_MIN_MXN})`),
  ];
  const total = round2(lines.reduce((s, l) => s + l.amount, 0));
  // El IVA suele ser acreditable para contribuyentes; se separa para el margen.
  const totalExIva = round2(total - iva);
  return {
    currency: 'MXN', quantity, route, routeLabel: r.label, imported: r.imported,
    lines, total, perUnit: round2(total / quantity), perUnitExIva: round2(totalExIva / quantity),
    assumptions: a, status: 'ESTIMADO',
  };
}

/**
 * Rango de margen bruto (no es promesa de ganancia). Precio de venta con IVA incluido.
 * Escenario bajo: precio −15 % y costos +10 %. Escenario alto: precio igual y costos −5 %.
 */
export function marginRange({ retailMxn, perUnitExIva, ivaPct = DEFAULT_ASSUMPTIONS.ivaPct }) {
  const net = retailMxn / (1 + ivaPct / 100);
  const m = (price, cost) => Math.round(((price - cost) / price) * 1000) / 10;
  return {
    low: m(net * 0.85, perUnitExIva * 1.1),
    mid: m(net, perUnitExIva),
    high: m(net, perUnitExIva * 0.95),
    netPrice: round2(net),
  };
}

export function addDays(isoDate, days) {
  const d = new Date(`${isoDate}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

export function arrivalDate({ today, supplier, route }) {
  return addDays(today, supplier.leadDays + routeInfo(route).transitDays);
}
