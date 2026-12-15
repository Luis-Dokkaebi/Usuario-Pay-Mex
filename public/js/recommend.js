// "¿Qué recomienda Pay Mex?" — reglas explicables. No es garantía de rentabilidad
// y nunca ejecuta compras: solo sugiere y explica.
import { landedCost, marginRange, arrivalDate, addDays, routesFor } from './cost.js';

export const ACTIONS = Object.freeze({
  COMPRAR: { label: 'COMPRAR AHORA', tone: 'ok' },
  ESPERAR: { label: 'ESPERAR', tone: 'warn' },
  NEGOCIAR: { label: 'NEGOCIAR', tone: 'info' },
  CAMBIAR_PROVEEDOR: { label: 'CAMBIAR DE PROVEEDOR', tone: 'info' },
  CAMBIAR_CANTIDAD: { label: 'CAMBIAR CANTIDAD', tone: 'warn' },
  NO_COMPRAR: { label: 'NO COMPRAR', tone: 'bad' },
});

const TARGET_MARGIN = 30;
const MIN_MARGIN = 20;
const VALIDITY_DAYS = 3;

function evaluate({ product, supplier, quantity, today, assumptions }) {
  const route = routesFor(supplier)[0];
  const cost = landedCost({ product, supplier, quantity, route, assumptions });
  const margin = marginRange({ retailMxn: product.retailMxn, perUnitExIva: cost.perUnitExIva });
  const arrives = arrivalDate({ today, supplier, route });
  return { supplier, route, cost, margin, arrives, inSeason: arrives <= product.seasonEnds };
}

/**
 * @param {{ product: object, supplier: object, suppliers: object[], quantity: number, today: string, assumptions?: object }} input
 */
export function recommend({ product, supplier, suppliers, quantity, today, assumptions }) {
  const base = evaluate({ product, supplier, quantity, today, assumptions });
  const alternatives = suppliers
    .filter((s) => s.id !== supplier.id)
    .map((s) => evaluate({ product, supplier: s, quantity, today, assumptions }));
  const bestAlt = alternatives
    .filter((x) => x.inSeason)
    .sort((x, y) => y.margin.mid - x.margin.mid)[0] || null;

  const evidence = [
    `Costo puesto estimado: $${base.cost.perUnit.toLocaleString('es-MX')} MXN por unidad (${base.cost.routeLabel}).`,
    `Margen bruto estimado: ${base.margin.low}% a ${base.margin.high}% (central ${base.margin.mid}%).`,
    `Llegada estimada (no garantizada): ${base.arrives}. Fin de temporada: ${product.seasonEnds}.`,
    `Saturación del mercado: ${product.saturation}.`,
    'Señales sociales: fuente no disponible (sin API oficial conectada).',
  ];
  const risks = [
    'Precio y proveedor son DEMO; requieren cotización real fechada.',
    'Tasas de IGI/DTA son supuestos hasta clasificar la fracción arancelaria.',
    `Tipo de cambio supuesto de ${base.cost.assumptions.fxMxnPerUsd} MXN/USD; una variación de ±5 % mueve el margen.`,
  ];
  if (supplier.verification !== 'VERIFICADO') risks.push('Proveedor sin verificación KYC.');

  let action; let why = []; let alternative = null; const changeIf = [];
  const nomIssue = /NOM/.test(product.hsNote);

  if (nomIssue) {
    action = 'NO_COMPRAR';
    why = ['El producto podría requerir certificación NOM y no hay evidencia de cumplimiento.', 'Sin certificado, la mercancía puede quedar retenida en aduana.'];
    changeIf.push('El proveedor entrega certificado NOM vigente para el modelo exacto.');
  } else if (quantity < product.moq) {
    action = 'CAMBIAR_CANTIDAD';
    why = [`La cantidad (${quantity}) es menor al MOQ del proveedor (${product.moq}).`, 'Por debajo del MOQ el precio unitario no está garantizado.'];
    alternative = `Sube a ${product.moq} unidades o busca un proveedor con MOQ menor.`;
    changeIf.push(`Un proveedor acepta ${quantity} unidades al mismo precio.`);
  } else if (!base.inSeason) {
    if (bestAlt) {
      action = 'CAMBIAR_PROVEEDOR';
      why = [`Con ${supplier.name} la mercancía llegaría después del fin de temporada (${product.seasonEnds}).`, `${bestAlt.supplier.name} llegaría el ${bestAlt.arrives}, dentro de temporada.`];
      alternative = `${bestAlt.supplier.name}: margen central ${bestAlt.margin.mid}% con llegada ${bestAlt.arrives}.`;
    } else {
      action = 'NO_COMPRAR';
      why = ['Ningún proveedor disponible entrega antes de que termine la temporada.'];
    }
    changeIf.push('Se confirma un plazo de entrega más corto por escrito.');
  } else if (base.margin.mid < MIN_MARGIN) {
    action = 'NEGOCIAR';
    const targetCost = base.margin.netPrice * (1 - TARGET_MARGIN / 100);
    why = [`El margen central (${base.margin.mid}%) queda por debajo del mínimo sugerido (${MIN_MARGIN}%).`];
    alternative = `Pide un precio que deje el costo puesto cerca de $${Math.round(targetCost)} MXN por unidad.`;
    changeIf.push(`El proveedor baja el precio lo suficiente para un margen ≥ ${TARGET_MARGIN}%.`);
  } else if (product.saturation === 'alta' && base.margin.mid < TARGET_MARGIN + 20) {
    action = 'ESPERAR';
    why = ['Mercado saturado: hay mucha oferta similar.', 'El margen no compensa el riesgo de competir por precio.'];
    alternative = 'Busca una variante diferenciada o espera a que baje el costo.';
    changeIf.push('Aparece una variante diferenciada con señales verificables.');
  } else if (bestAlt && bestAlt.margin.mid > base.margin.mid + 8) {
    action = 'CAMBIAR_PROVEEDOR';
    why = [`${bestAlt.supplier.name} ofrece mejor margen estimado (${bestAlt.margin.mid}% vs ${base.margin.mid}%).`];
    alternative = `${bestAlt.supplier.name} con llegada ${bestAlt.arrives}.`;
    changeIf.push(`${supplier.name} iguala la condición de precio.`);
  } else {
    action = 'COMPRAR';
    why = [`Margen central de ${base.margin.mid}% con llegada dentro de temporada.`, 'Cantidad igual o mayor al MOQ.'];
    alternative = bestAlt ? `${bestAlt.supplier.name} con margen central de ${bestAlt.margin.mid}% (también en temporada).` : null;
    changeIf.push(`El costo puesto sube más de 10 % o el tipo de cambio supera ${Math.round(base.cost.assumptions.fxMxnPerUsd * 1.05 * 100) / 100}.`);
  }
  changeIf.push('Se conectan señales sociales verificadas que contradicen la tendencia.');

  return {
    action, ...ACTIONS[action], why, evidence, risks, alternative, changeIf,
    confidence: 'baja',
    confidenceNote: 'Confianza baja: datos DEMO y sin señales sociales verificadas.',
    expiresAt: addDays(today, VALIDITY_DAYS),
    base, alternatives,
  };
}
