// Informes del dueño: todo lo del mes para decidir, y el historial de turnos de la caja.
import { G, S, esc, plata, dia, hace, hoy, mesDe, otroMes, finMes, suma, barra, toast } from './base.js?v=c80d47b4';
import { pintar, cargar } from './app.js?v=c80d47b4';
import { mesNav, resumenDia } from './plata.js?v=c80d47b4';
const pct = (a, b) => b > 0 ? Math.round(a / b * 1000) / 10 : 0, pc = x => String(x).replace('.', ',').replace('-', '−') + '%';
const TABS = { resumen: 'Resumen', estado: 'Estado de resultados', productos: 'Por producto', vendedores: 'Por vendedor', meses: 'Mes a mes', turnos: 'Turnos' };
const ORDEN = { ventas: 'Más vendidos', ganancia: 'Más ganancia', margen: 'Menos rentables' };
const vacio = t => `<p class="suave">${t}</p>`;

export async function pedir(rpc) {
  const n = S.negocio, mes = m => ({ n, p_desde: m, p_hasta: finMes(m) }), i = S.informe;
  if (i === 'turnos') return { i, t: await rpc('turnos', mes(S.mes)) };
  if (i === 'meses') return { i, m: await rpc('meses', { n, p_mes: S.mes }) };
  if (i === 'productos') return { i, f: await rpc('informe', mes(S.mes)) };
  if (i === 'vendedores') { const [f, com] = await Promise.all([rpc('informe', mes(S.mes)), rpc('comisiones', { n, p_mes: S.mes })]); return { i, f, com }; }
  if (i === 'estado') { const [r, a, f] = await Promise.all([rpc('reporte', mes(S.mes)), rpc('reporte', mes(otroMes(S.mes, -1))), rpc('informe', mes(S.mes))]); return { i, r, a, f }; }
  return { i, r: await rpc('reporte', mes(S.mes)) };
}
export function resultado(r) {
  const netas = r.ventas - r.devoluciones, bruta = netas - r.costo, gastos = suma(r.gastos, g => g.valor), res = bruta - r.financieras - gastos - r.ajustes, margen = pct(bruta - r.financieras, netas);
  return { netas, bruta, gastos, res, margen, equilibrio: margen > 0 ? Math.round(r.fijos / (margen / 100)) : null };
}
const sinCosto = v => v ? `<p class="aviso2">Hay ${plata(v)} en ventas de productos sin costo. La ganancia real es menor. Ponles el costo en su ficha.</p>` : '';
const actual = () => S.mes >= hoy().slice(0, 8) + '01';

const VISTA = {
  resumen({ r }) {
    const x = resultado(r), f = (t, n, c = '') => `<dt class="${c}">${t}</dt><dd class="${c}">${plata(n)}</dd>`, lista = l => l.length ? l.map(y => barra(y.nombre, y.valor, Math.max(...l.map(z => z.valor)))).join('') : vacio('Sin datos este mes.');
    const dias = Object.fromEntries(r.dias.map(d => [d.dia, d.valor])), ult = +finMes(S.mes).slice(8), max = Math.max(1, ...r.dias.map(d => d.valor));
    return `<div class="caja"><h2>${x.res >= 0 ? 'La tienda va ganando' : 'La tienda va perdiendo'}</h2><div class="precio ${x.res >= 0 ? 'hay' : 'mal'}">${plata(x.res)}</div>
      <dl>${f(`Ventas (${r.cuantas})`, x.netas)}${f('Ganancia antes de gastos', x.bruta)}${f('Gastos anotados', -x.gastos)}${r.cuantas ? f('Promedio por venta', Math.round(x.netas / r.cuantas)) : ''}${r.descuentos ? f('Descuentos que se dieron', r.descuentos) : ''}</dl>${sinCosto(r.sin_costo)}</div>
    <div class="caja"><h2>¿Cuánto hay que vender para no perder?</h2>${x.equilibrio ? `<div class="precio">${plata(x.equilibrio)}</div><p>Es lo que cubre los gastos fijos de ${plata(r.fijos)}, con una ganancia de ${pc(x.margen)} por venta.</p><div class="meta"><i style="width:${Math.min(100, Math.max(0, x.netas) / x.equilibrio * 100)}%"></i></div><p class="chico">${x.netas >= x.equilibrio ? 'Se pasó este mes.' : `Faltan ${plata(x.equilibrio - x.netas)}.`}</p>` : vacio('Se calcula apenas haya ventas con costo.')}</div>
    <div class="caja"><h2>Ventas por día</h2><div class="dias" role="img" aria-label="Ventas de cada día del mes">${Array.from({ length: ult }, (_, i) => { const d = S.mes.slice(0, 8) + String(i + 1).padStart(2, '0'), v = dias[d] || 0; return `<span title="${dia(d)}: ${plata(v)}"><i style="height:${Math.max(0, v / max * 100)}%"></i></span>`; }).join('')}</div><div class="eje"><span>1</span><span>${Math.round(ult / 2)}</span><span>${ult}</span></div><p class="chico suave">El mejor día: ${r.dias.length ? `${dia(r.dias.reduce((a, b) => b.valor > a.valor ? b : a).dia)}, ${plata(max)}` : 'todavía no hay'}.</p></div>
    <div class="caja"><h2>Cómo pagaron</h2>${lista(r.medios)}</div>
    <div class="caja"><h2>Por tipo de producto</h2>${lista(r.categorias)}</div>
    ${r.quietos.length && actual() ? `<div class="caja"><h2>Mercancía quieta: más de 60 días sin moverse</h2><ul class="plana">${r.quietos.map(q => `<li><span>${esc(q.nombre)} (${q.unidades})</span><b>${q.valor ? plata(q.valor) : 'Sin costo'}</b></li>`).join('')}</ul></div>` : ''}`;
  },
  estado({ r, a, f }) {
    const x = resultado(r), y = resultado(a), nombres = [...new Set([...r.gastos, ...a.gastos].map(g => g.nombre))], de = (z, k) => z.gastos.find(g => g.nombre === k)?.valor || 0;
    const fila = (t, v, w, c = '') => `<tr class="${c}"><th scope="row">${t}</th><td>${plata(v)}${x.netas > 0 && t !== 'Ventas netas' ? `<span class="chico suave">${pc(pct(Math.abs(v), x.netas))}</span>` : ''}</td><td class="suave">${plata(w)}</td></tr>`, si = (t, v, w) => v || w ? fila(t, v, w) : '';
    const s = actual() ? { inventario: r.inventario.valor, unidades: r.inventario.unidades, cobrar: r.cobrar, pagar: r.pagar } : f.saldos;
    return `<div class="caja"><h2>${x.res >= 0 ? 'Utilidad' : 'Pérdida'} del mes</h2><div class="precio ${x.res >= 0 ? 'hay' : 'mal'}">${plata(x.res)}</div>
      <div class="rueda"><table><thead><tr><th scope="col"><span class="oculto">Concepto</span></th><th scope="col">Este mes</th><th scope="col">Mes anterior</th></tr></thead><tbody>
      ${fila('Ventas', r.ventas, a.ventas)}${si('Devoluciones', -r.devoluciones, -a.devoluciones)}${fila('Ventas netas', x.netas, y.netas, 'fuerte')}${fila('Costo de lo vendido', -r.costo, -a.costo)}${fila('Utilidad bruta', x.bruta, y.bruta, 'fuerte')}
      ${nombres.map(k => fila(esc(k || 'Otros'), -de(r, k), -de(a, k))).join('')}${si('Cobro de Addi, tarjetas y otros', -r.financieras, -a.financieras)}${si('Mercancía perdida o ajustada', -r.ajustes, -a.ajustes)}${fila('Resultado', x.res, y.res, 'fuerte')}</tbody></table></div>${sinCosto(r.sin_costo)}
      <p class="chico suave">El porcentaje es la parte de las ventas netas. Cuenta los gastos que ya anotaste. Comprar mercancía no es gasto: su costo entra cuando se vende.${r.personal ? ` Lo personal (${plata(r.personal)}) va aparte.` : ''}${r.consignacion ? ` De la consignación hay que entregar ${plata(r.consignacion)}.` : ''}</p></div>
    <div class="caja"><h2>${actual() ? 'Cómo está la tienda hoy' : 'Cómo quedó la tienda ese mes'}</h2>${s ? `<dl><dt>Mercancía, al costo (${s.unidades} unidades)</dt><dd>${plata(s.inventario)}</dd><dt>Le deben a la tienda</dt><dd>${plata(s.cobrar)}</dd><dt>La tienda debe</dt><dd>${plata(-s.pagar)}</dd>${s.plata != null ? `<dt>Plata en caja y bancos</dt><dd>${plata(s.plata)}</dd>` : ''}</dl>${s.guardado_en ? `<p class="chico suave">Guardado en el último cierre de caja, ${hace(s.guardado_en)}.</p>` : `<p class="chico suave">Se guarda con cada cierre de caja, para que lo compares después.${r.alegra.valor ? ` Alegra decía ${plata(r.alegra.valor)} en mercancía.` : ''}</p>`}` : vacio('Ese mes no se cerró la caja, por eso no quedó guardado.')}</div>`;
  },
  productos({ f }) {
    const l = f.productos.map(p => ({ ...p, ganancia: p.ventas - p.costo, margen: pct(p.ventas - p.costo, p.ventas) })), bien = p => !p.sin_costo, k = S.orden;
    if (!l.length) return vacio('Sin ventas este mes.');
    l.sort((a, b) => k === 'ventas' ? b.ventas - a.ventas : bien(b) - bien(a) || (k === 'margen' ? a.margen - b.margen : b.ganancia - a.ganancia));
    const con = l.filter(bien), v = suma(con, p => p.ventas), g = suma(con, p => p.ganancia);
    return `<div class="caja"><dl><dt>Vendido</dt><dd>${plata(suma(l, p => p.ventas))}</dd><dt>Unidades</dt><dd>${suma(l, p => p.unidades)}</dd><dt>Ganancia antes de gastos</dt><dd>${plata(g)}</dd><dt>Rentabilidad</dt><dd>${pc(pct(g, v))}</dd></dl>${sinCosto(suma(l, p => p.sin_costo))}</div>
    <div class="chips">${Object.entries(ORDEN).map(([o, t]) => `<button data-a="orden-informe" data-o="${o}" aria-pressed="${k === o}">${t}</button>`).join('')}</div>
    ${l.map(p => `<details><summary><span class="txt"><b>${esc(p.nombre)}</b><span class="chico suave">${p.unidades} ${p.unidades === 1 ? 'unidad' : 'unidades'} · ${plata(p.ventas)}</span></span><span class="der"><b class="${!bien(p) ? '' : p.ganancia < 0 ? 'mal' : 'hay'}">${bien(p) ? plata(p.ganancia) : 'Sin costo'}</b>${bien(p) ? `<span class="chico suave">${pc(p.margen)}</span>` : ''}</span></summary>
      <div class="dentroi"><dl>${p.unidades > 0 ? `<dt>Se vendió en promedio a</dt><dd>${plata(Math.round(p.ventas / p.unidades))}</dd>${bien(p) ? `<dt>Costo de cada uno</dt><dd>${plata(Math.round(p.costo / p.unidades))}</dd><dt>Ganas en cada uno</dt><dd>${plata(Math.round(p.ganancia / p.unidades))}</dd>` : ''}` : ''}${p.rebaja ? `<dt>Descuentos que se dieron</dt><dd>${plata(p.rebaja)}</dd>` : ''}<dt>Quedan hoy en la tienda</dt><dd>${p.quedan}</dd>${p.tallas.length > 1 || p.tallas[0]?.talla !== 'Única' ? `<dt>Tallas vendidas</dt><dd>${p.tallas.map(t => `${esc(t.talla)} (${t.unidades})`).join(', ')}</dd>` : ''}</dl></div></details>`).join('')}
    <p class="chico suave">La ganancia es precio menos costo. Todavía no descuenta los gastos ni lo que cobran Addi y las tarjetas.</p>`;
  },
  vendedores({ f, com }) {
    if (!f.vendedores.length) return vacio('Sin ventas este mes.');
    const tot = suma(f.vendedores, v => v.ventas);
    return f.vendedores.map(v => { const c = com.find(c => c.id === v.id) || {}, g = v.ventas - v.costo; return `<div class="caja"><h2>${esc(v.nombre)}</h2><div class="precio">${plata(v.ventas)}</div>${c.meta ? `<div class="meta"><i style="width:${Math.min(100, Math.max(0, v.ventas) / c.meta * 100)}%"></i></div><p class="chico">${v.ventas >= c.meta ? `Cumplió la meta de ${plata(c.meta)}.${c.bono ? ` Bono: ${plata(c.bono)}.` : ''}` : `Va en ${pc(pct(v.ventas, c.meta))} de la meta de ${plata(c.meta)}.`}</p>` : ''}
      <dl><dt>De todo lo vendido</dt><dd>${pc(pct(v.ventas, tot))}</dd><dt>Ventas entregadas</dt><dd>${v.cuantas}</dd><dt>Unidades</dt><dd>${v.unidades}</dd>${v.cuantas ? `<dt>Promedio por venta</dt><dd>${plata(Math.round((v.ventas + v.devuelto) / v.cuantas))}</dd>` : ''}<dt>Ganancia que dejó</dt><dd>${plata(g - v.sin_costo)}</dd><dt>Descuentos que dio</dt><dd>${plata(v.rebaja)}</dd>${v.devuelto ? `<dt>Le devolvieron</dt><dd>${plata(v.devuelto)}</dd>` : ''}</dl></div>`; }).join('') + `<p class="chico suave">La meta es la que tiene hoy cada uno.${suma(f.vendedores, v => v.sin_costo) ? ' La ganancia no incluye los productos sin costo.' : ''}</p>`;
  },
  meses({ m }) {
    if (!m.length) return vacio('Todavía no hay ventas ni gastos.');
    const l = m.map(resMes), t = ['ventas', 'ganancia', 'gastos', 'res'].map(k => suma(l, x => x[k])), max = Math.max(1, ...l.map(x => x.ventas));
    return `${l.length > 1 ? `<div class="caja"><h2>Total de estos ${l.length} meses</h2><div class="precio ${t[3] < 0 ? 'mal' : 'hay'}">${plata(t[3])}</div><dl><dt>Ventas</dt><dd>${plata(t[0])}</dd><dt>Ganancia antes de gastos</dt><dd>${plata(t[1])}</dd><dt>Gastos</dt><dd>${plata(-t[2])}</dd></dl></div>` : ''}
    <ul class="lista">${l.map(x => `<li><button data-a="ver-mes" data-m="${x.mes}"><span class="txt"><b>${mesDe(x.mes).replace(/^./, c => c.toUpperCase())}</b><span class="chico suave">Ventas ${plata(x.ventas)}</span><span class="chico suave">Ganancia ${plata(x.ganancia)} · Gastos ${plata(x.gastos)}</span></span><b class="saldo ${x.res < 0 ? 'mal' : 'hay'}">${plata(x.res)}</b></button></li>`).join('')}</ul><p class="chico suave">Toca un mes para ver su estado de resultados. Los gastos incluyen lo que cobran Addi y las tarjetas y la mercancía perdida.</p>${sinCosto(suma(l, x => x.sin_costo))}
    <div class="caja"><h2>Ventas de cada mes</h2>${l.map(x => barra(mesDe(x.mes), x.ventas, max)).join('')}</div>`;
  },
  turnos({ t }) {
    if (!t.length) return vacio('Este mes no hay cierres de caja. Cada turno queda aquí al cerrar la caja.');
    const f = suma(t, x => Math.min(0, x.contado - x.esperado)), s = suma(t, x => Math.max(0, x.contado - x.esperado));
    return `<div class="caja"><dl><dt>Turnos cerrados</dt><dd>${t.length}</dd><dt>Faltó en total</dt><dd class="${f ? 'mal' : ''}">${plata(f)}</dd><dt>Sobró en total</dt><dd>${plata(s)}</dd></dl></div>
    ${t.map(x => { const d = x.contado - x.esperado; return `<details><summary><span class="txt"><b>${hace(x.cerrada_en)}</b><span class="chico suave">Cerró ${esc(x.cerro || '')}${x.resumen ? ` · vendido ${plata(x.resumen.vendido)}` : ''}</span></span><b class="${d ? 'mal' : 'hay'}">${d ? (d < 0 ? 'Faltó ' : 'Sobró ') + plata(Math.abs(d)) : 'Cuadró'}</b></summary>
      <div class="dentroi"><dl>${x.abierta_en ? `<dt>Abrió ${esc(x.abrio || '')}<span class="chico suave">${hace(x.abierta_en)}</span></dt><dd>${plata(x.base)}</dd>` : ''}<dt>Efectivo que debía haber</dt><dd>${plata(x.esperado)}</dd><dt>Efectivo que se contó</dt><dd>${plata(x.contado)}</dd>${x.retirado ? `<dt>Se sacó para guardar</dt><dd>${plata(x.retirado)}</dd>` : ''}</dl>${x.nota ? `<p>${esc(x.nota)}</p>` : ''}${x.vendedores.length ? `<h3>Quién vendió</h3><dl>${x.vendedores.map(v => `<dt>${esc(v.nombre)} (${v.cuantas})</dt><dd>${plata(v.valor)}</dd>`).join('')}</dl>` : ''}${x.resumen ? `<h3>Ventas y gastos</h3>${resumenDia(x.resumen)}` : ''}</div></details>`; }).join('')}`;
  },
};
const resMes = m => { const ganancia = m.ventas - m.costo, gastos = m.gastos + m.financieras + m.ajustes; return { ...m, ganancia, gastos, res: ganancia - gastos }; };

export function vInformes() {
  const listo = G.X?.i === S.informe;
  return `<h1>Informes</h1><div class="chips">${Object.entries(TABS).map(([k, t]) => `<button data-a="informe" data-i="${k}" aria-pressed="${S.informe === k}">${t}</button>`).join('')}</div>${mesNav()}
  ${listo ? VISTA[S.informe](G.X) + '<p class="fila"><button data-a="excel">' + (G.M.prueba ? 'Copiar para Excel' : 'Descargar para Excel') + '</button></p>' : '<p class="cargando">Cargando…</p>'}`;
}

function tabla() {
  const X = G.X, m = S.mes.slice(0, 7);
  if (X.i === 'productos') return [['Mes', 'Producto', 'Tipo', 'Unidades', 'Ventas', 'Costo', 'Ganancia', 'Rentabilidad %', 'Descuentos', 'Quedan', 'Tallas'], ...X.f.productos.map(p => [m, p.nombre, p.categoria, p.unidades, p.ventas, ...(p.sin_costo ? ['', '', ''] : [p.costo, p.ventas - p.costo, pct(p.ventas - p.costo, p.ventas)]), p.rebaja, p.quedan, p.tallas.map(t => `${t.talla} (${t.unidades})`).join(', ')])];
  if (X.i === 'vendedores') return [['Mes', 'Vendedor', 'Ventas netas', 'Cuántas', 'Unidades', 'Ganancia', 'Descuentos', 'Devoluciones'], ...X.f.vendedores.map(v => [m, v.nombre, v.ventas, v.cuantas, v.unidades, v.ventas - v.costo - v.sin_costo, v.rebaja, v.devuelto])];
  if (X.i === 'meses') return [['Mes', 'Ventas', 'Costo', 'Ganancia', 'Gastos', 'Resultado', 'Cuántas ventas', 'Unidades'], ...X.m.map(resMes).map(x => [x.mes.slice(0, 7), x.ventas, x.costo, x.ganancia, x.gastos, x.res, x.cuantas, x.unidades])];
  if (X.i === 'turnos') return [['Abrió', 'Hora', 'Base', 'Cerró', 'Hora', 'Vendido', 'Debía haber', 'Contó', 'Diferencia', 'Guardó', 'Nota'], ...X.t.map(t => [t.abrio || '', t.abierta_en ? hace(t.abierta_en) : '', t.base ?? '', t.cerro, hace(t.cerrada_en), t.resumen?.vendido ?? '', t.esperado, t.contado, t.contado - t.esperado, t.retirado, t.nota || ''])];
  const r = X.r, x = resultado(r);
  return [['Mes', m], ['Ventas', r.ventas], ['Devoluciones', -r.devoluciones], ['Ventas netas', x.netas], ['Costo de lo vendido', -r.costo], ['Utilidad bruta', x.bruta], ...r.gastos.map(g => ['Gasto: ' + g.nombre, -g.valor]), ['Addi, tarjetas y otros', -r.financieras], ['Mercancía perdida o ajustada', -r.ajustes], ['Resultado', x.res], ['Ventas de productos sin costo', r.sin_costo], ...(X.i === 'resumen' ? [...r.medios.map(p => ['Pagaron con ' + p.nombre, p.valor]), ...r.dias.map(d => ['Ventas del ' + d.dia, d.valor])] : [])];
}
// Un texto que empiece por = + - @ Excel lo leería como fórmula.
const celda = v => typeof v === 'number' ? String(v).replace('.', ',') : String(v ?? '').replace(/^[=+\-@\t]/, "'$&").replace(/[\t\n]/g, ' ');
const ir = async () => { G.X = {}; pintar(); await cargar(); pintar(); };
export const acciones = {
  informe(d) { S.informe = d.i; return ir(); },
  'ver-mes'(d) { S.mes = d.m; S.informe = 'estado'; scrollTo(0, 0); return ir(); },
  'orden-informe'(d) { S.orden = d.o; pintar(); },
  async excel() {
    const t = tabla();
    if (G.M.prueba) { try { await navigator.clipboard.writeText(t.map(l => l.map(celda).join('\t')).join('\n')); return toast('Copiado. Pégalo en Excel.'); } catch { throw Error('Este navegador no deja copiar'); } }
    const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(new Blob(['\ufeff' + t.map(l => l.map(c => `"${celda(c).replace(/"/g, '""')}"`).join(';')).join('\r\n')], { type: 'text/csv' })), download: `${TABS[S.informe]} ${S.informe === 'meses' ? 'hasta ' : ''}${S.mes.slice(0, 7)}.csv` });
    a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  },
};
