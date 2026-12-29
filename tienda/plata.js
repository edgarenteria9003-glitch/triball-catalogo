// Caja, por cobrar, deudas, gastos, reportes, precios del catálogo y equipo.
import { $, G, S, esc, plata, precio, numero, fechaDe, dueno, medios, toast, mini, campo, campoPlata, chipsMedio, hace, hoy, dia, mesDe, otroMes, finMes, suma, barra, opciones } from './base.js?v=d3f606df';
import { hacer, pintar, cargar } from './app.js?v=d3f606df';
const real = () => medios(m => m.tipo !== 'credito' && (m.tipo !== 'guardado' || dueno())), pct = (a, b) => b > 0 ? Math.round(a / b * 1000) / 10 : 0;
const NOMBRE = { base: 'Entró a la caja', retiro: 'Se sacó de la caja' }, GASTOS = ['Flete o envío', 'Bolsas', 'Refrigerio', 'Aseo', 'Transporte', 'Otro'];
// Lo que pasó en el día: sirve para la caja abierta y para cada cierre guardado.
const resumenDia = r => { const f = (t, n, c = '') => `<dt class="${c}">${t}</dt><dd class="${c}">${plata(n)}</dd>`;
  return `<dl>${f(`Vendido (${r.cuantas} ${r.cuantas === 1 ? 'venta' : 'ventas'})`, r.vendido, 'fuerte')}${r.entro.map(m => f(`Entró por ${esc(m.medio)}`, m.valor)).join('')}${r.credito.map(m => f(`${esc(m.medio)}, por cobrar`, m.valor)).join('')}${r.gastos.length ? f('Gastos de la caja', -suma(r.gastos, g => g.valor), 'fuerte') : ''}${r.gastos.map(g => f(`${esc(g.categoria)}${g.nota ? `<span class="chico suave">${esc(g.nota)}</span>` : ''}`, -g.valor)).join('')}</dl>`; };

export function vCaja() {
  const c = G.X, l = (t, n) => `<dt>${t}</dt><dd>${plata(n)}</dd>`;
  const deAntes = c.abierta && fechaDe(new Date(c.desde)) !== hoy(), nunca = !c.desde;
  return `<h1>Caja ${c.abierta ? 'abierta' : 'cerrada'}</h1>${deAntes ? `<p class="aviso2"><b>Quedó abierta desde el ${hace(c.desde)}.</b> Ciérrala y abre la de hoy.</p>` : ''}<div class="caja"><h2>Efectivo que debe haber</h2><div class="precio">${plata(c.esperado)}</div>
    <dl>${l(c.desde ? `${c.abierta ? 'Abrió con' : 'Quedó del cierre'} (${hace(c.desde)})` : 'Todavía no hay cierres', c.inicial)}${l('Ventas en efectivo', c.ventas)}${c.cobros ? l('Saldos y encargos cobrados', c.cobros) : ''}${c.base ? l('Entró a la caja', c.base) : ''}${c.salidas ? l('Salió de la caja', c.salidas) : ''}</dl></div>
  ${S.accion === 'cerrar' ? `<div class="caja"><h2>Cerrar la caja</h2>${campoPlata('k-contado', '¿Cuánto efectivo contaste?')}${campoPlata('k-retirado', '¿Cuánto sacas para guardar?')}${campo('k-nota', 'Si no cuadra, ¿qué pudo pasar?')}
    <p id="k-dif"></p><p class="fila"><button data-a="cancelar">Cancelar</button><button class="principal" data-a="confirmar-cierre">Cerrar caja</button></p></div>`
  : S.accion === 'abrir' ? `<div class="caja"><h2>Abrir la caja</h2>${campoPlata('k-contado', '¿Con cuánto efectivo empiezas hoy?', nunca ? '' : c.esperado)}${nunca ? '' : campo('k-nota', 'Si no es lo que quedó ayer, ¿qué pasó?')}
    <p id="k-dif"></p><p class="fila"><button data-a="cancelar">Cancelar</button><button class="principal" data-a="confirmar-abrir">Abrir caja</button></p></div>`
  : !c.abierta ? '<p><button class="principal ancho grande" data-a="accion" data-q="abrir">Abrir la caja</button></p>'
  : S.accion === 'mover' ? `<div class="caja"><h2>Anotar en la caja</h2><label for="k-que">¿Qué fue?</label><select id="k-que">${Object.entries(NOMBRE).map(([k, t]) => `<option value="${k}">${t}</option>`).join('')}</select>${campoPlata('k-valor', '¿Cuánto?')}${campo('k-nota', '¿En qué o para qué?')}
    <p class="fila"><button data-a="cancelar">Cancelar</button><button class="principal" data-a="confirmar-mover">Guardar</button></p></div>`
  : S.accion === 'gasto' ? `<div class="caja"><h2>Gasto de la caja</h2><label>¿En qué?</label><div class="chips">${GASTOS.map(g => `<button data-a="tipo-gasto" data-g="${g}" aria-pressed="${S.item === g}">${g}</button>`).join('')}</div>${campoPlata('k-valor', '¿Cuánto?')}${campo('k-nota', 'Detalle')}
    <p class="fila"><button data-a="cancelar">Cancelar</button><button class="principal" data-a="confirmar-gasto">Guardar gasto</button></p></div>`
  : '<p class="fila ancha"><button data-a="accion" data-q="gasto">Anotar un gasto</button><button data-a="accion" data-q="mover">Entró o se sacó plata</button><button class="principal" data-a="accion" data-q="cerrar">Cerrar la caja</button></p>'}
  <h2>${c.abierta ? 'Lo que va de hoy' : 'Desde el último cierre'}</h2>${c.cuantas || c.entro.length || c.gastos.length ? `<div class="caja">${resumenDia(c)}</div>` : '<p class="suave">Todavía no hay ventas ni gastos.</p>'}
  <h2>Aperturas y cierres</h2>${c.cierres.length ? `<ul class="lista">${c.cierres.map(x => { const d = x.tipo === 'apertura' && !x.nota ? 0 : x.contado - x.esperado; return `<li class="item"><span class="txt"><b>${x.tipo === 'apertura' ? 'Apertura' : 'Cierre'}, ${hace(x.creado_en)}</b><span class="chico suave">${esc(x.persona)} ${x.tipo === 'apertura' ? 'abrió con' : 'cerró y contó'} ${plata(x.contado)}${x.retirado ? `, guardó ${plata(x.retirado)}` : ''}${x.nota ? `. ${esc(x.nota)}` : ''}</span></span><b class="${d ? 'mal' : 'hay'}">${d ? (d < 0 ? 'Faltó ' : 'Sobró ') + plata(Math.abs(d)) : 'Cuadró'}</b>${x.resumen ? `<details class="dentro"><summary>Ver ventas y gastos</summary>${resumenDia(x.resumen)}</details>` : ''}</li>`; }).join('')}</ul>` : '<p class="suave">Aquí queda cada cierre con el nombre de quien contó.</p>'}`;
}

const COSA = { venta: 'Venta', cobro: 'Pagaron un saldo', devolucion: 'Devolución', anulacion: 'Venta anulada', base: 'Se puso en la caja', retiro: 'Se sacó de la caja', caja_menor: 'Caja menor', gasto: 'Gasto', personal: 'Gasto personal', pago: 'Pago de deuda', comision: 'Lo que descontaron', traslado: 'Traslado', ajuste: 'Ajuste', cierre: 'Cierre de caja' };
export function vBancos() {
  const { b, m } = G.X, cs = b.cuentas, total = suma(cs, c => c.saldo), c = cs.find(c => c.cuenta === S.cuenta);
  if (c && m) return `<button data-a="cuenta" data-c="">Volver</button><h1>${esc(c.cuenta)}</h1><div class="precio ${c.saldo < 0 ? 'mal' : ''}">${plata(c.saldo)}</div>${c.medios.length > 1 ? `<p class="chico suave">Aquí llega: ${esc(c.medios.join(', '))}</p>` : ''}
    ${S.accion === 'pasar' ? `<div class="caja"><h2>Pasar plata a otra cuenta</h2><label for="t-a">¿A dónde?</label><select id="t-a">${opciones(cs.filter(x => x !== c).map(x => x.cuenta))}</select>${campoPlata('t-valor', '¿Cuánto?')}${campo('t-fecha', 'Fecha', hoy(), `type="date" max="${hoy()}"`)}${campo('t-nota', 'Detalle, si quieres')}<p class="fila"><button data-a="cancelar">Cancelar</button><button class="principal" data-a="confirmar-traslado">Guardar</button></p></div>`
    : S.accion === 'cuadrar' ? `<div class="caja"><h2>${c.abierta ? 'Cuadrar la cuenta' : 'Saldo inicial'}</h2>${campoPlata('t-real', c.tipo === 'banco' ? '¿Cuánto dice el banco hoy?' : '¿Cuánto hay hoy?')}<p id="t-dif"></p>${c.abierta ? campo('t-nota', 'Si no cuadra, ¿qué pudo pasar?') : ''}<p class="fila"><button data-a="cancelar">Cancelar</button><button class="principal" data-a="confirmar-cuadre">Guardar</button></p></div>`
    : `<p class="fila">${c.tipo === 'caja' ? '<button data-a="ir" data-v="caja">Ir a Caja</button>' : `<button data-a="accion" data-q="cuadrar">${c.abierta ? 'Cuadrar' : 'Poner saldo de hoy'}</button>`}<button class="principal" data-a="accion" data-q="pasar">Pasar plata</button></p>`}
    ${mesNav()}<div class="caja"><dl><dt>Había al empezar</dt><dd>${plata(m.antes)}</dd><dt>Entró</dt><dd>${plata(suma(m.filas, f => Math.max(0, f.valor)))}</dd><dt>Salió</dt><dd>${plata(-suma(m.filas, f => Math.min(0, f.valor)))}</dd><dt class="fuerte">Quedó</dt><dd class="fuerte">${plata(m.saldo)}</dd></dl></div>
    ${m.filas.length ? `<ul class="lista">${m.filas.map(f => `<li class="item"><span class="txt"><b>${COSA[f.clase] || f.clase}</b><span class="chico suave">${dia(f.fecha)}${f.detalle ? ` · ${esc(f.detalle)}` : ''}${f.persona ? ` · ${esc(f.persona)}` : ''}</span></span><b class="${f.valor > 0 ? 'hay' : ''}">${f.valor > 0 ? '+' : ''}${plata(f.valor)}</b></li>`).join('')}</ul>` : '<p class="suave">Sin movimientos este mes.</p>'}`;
  const faltan = cs.filter(c => !c.abierta);
  return `<h1>Bancos y efectivo</h1><div class="caja"><h2>Plata que hay en total</h2><div class="precio ${total < 0 ? 'mal' : ''}">${plata(total)}</div>${faltan.length ? `<p class="mal">Falta poner cuánto hay hoy en: ${esc(faltan.map(c => c.cuenta).join(', '))}. Toca cada una.</p>` : ''}</div>
  <ul class="lista">${cs.map(c => `<li><button data-a="cuenta" data-c="${esc(c.cuenta)}"><span class="txt"><b>${esc(c.cuenta)}</b><span class="chico suave">Este mes entró ${plata(c.entro)} y salió ${plata(c.salio)}</span></span><b class="saldo ${c.saldo < 0 ? 'mal' : ''}">${plata(c.saldo)}</b></button></li>`).join('')}</ul>
  <h2>Por llegar</h2>${b.llegar.length ? `<div class="caja"><dl>${b.llegar.map(x => `<dt>${esc(x.nombre)} (${x.cuantas} ${x.cuantas === 1 ? 'venta' : 'ventas'})${x.atrasado ? `<span class="chico mal">Atrasado: ${plata(x.atrasado)}</span>` : x.toca ? `<span class="chico suave">Paga la más vieja antes del ${dia(x.toca)}</span>` : ''}</dt><dd>${plata(x.valor)}</dd>`).join('')}</dl><p class="chico suave">Cuando te consignen, regístralo en Por cobrar y pasa al banco que escojas.</p></div>` : '<p class="suave">Addi y Sistecrédito no deben nada.</p>'}
  ${b.plazos.length ? `<div class="caja"><b>¿Cada cuántos días te pagan?</b>${b.plazos.map(p => `<div class="medio"><label for="pl-${esc(p.medio)}">${esc(p.medio)}</label><input id="pl-${esc(p.medio)}" inputmode="numeric" data-plazo="${esc(p.medio)}" value="${p.dias || ''}"><span></span></div>`).join('')}<p><button data-a="guardar-plazos">Guardar días</button></p></div>` : ''}
  <h2>¿A qué cuenta llega cada pago?</h2><p class="suave">Si dos llegan al mismo banco, escribe el mismo nombre.</p><div class="caja">${b.destinos.map((d, i) => `<label for="de-${i}">${esc(d.medio)}</label><input id="de-${i}" list="bancos" data-destino="${esc(d.medio)}" value="${esc(d.cuenta)}">`).join('')}<datalist id="bancos">${[...new Set(b.destinos.map(d => d.cuenta))].map(x => `<option value="${esc(x)}">`).join('')}</datalist><p><button data-a="guardar-destinos">Guardar cuentas</button></p></div>`;
}

export function vCuentas() {
  const pagar = S.vista === 'deudas', l = G.X, t = suma(l, c => c.saldo), grupos = Object.entries(l.reduce((o, c) => ((o[c.tercero] ||= []).push(c), o), {})).sort((a, b) => suma(b[1], c => c.saldo) - suma(a[1], c => c.saldo));
  const marcadas = l.filter(c => S.marcadas.includes(c.id)), sm = suma(marcadas, c => c.saldo), una = marcadas.length === 1 && marcadas[0];
  const form = una && S.accion === 'abono' ? `${campoPlata('a-valor', `¿Cuánto ${pagar ? 'pagaste' : 'pagó'}? Falta ${plata(una.saldo)}`, una.saldo)}` : campoPlata('a-recibido', `¿Cuánto entró de verdad? Marcaste ${plata(sm)}`, sm - suma(marcadas, c => c.costo));
  if (marcadas.length && ['pago', 'abono'].includes(S.accion)) return `<button data-a="accion" data-q="">Volver</button><h1>Registrar pago</h1><div class="caja"><p><b>${esc([...new Set(marcadas.map(c => c.tercero))].join(', '))}</b>, ${marcadas.length} ${marcadas.length === 1 ? 'factura' : 'facturas'}</p>
    ${una && !pagar ? `<div class="doble"><button data-a="accion" data-q="pago" aria-pressed="${S.accion === 'pago'}">Quedó pagada</button><button data-a="accion" data-q="abono" aria-pressed="${S.accion === 'abono'}">Es un abono</button></div>` : ''}
    ${!pagar ? form : una ? campoPlata('a-valor', `¿Cuánto pagaste? Falta ${plata(una.saldo)}`, una.saldo) : `<p>Se pagan completas: <b>${plata(sm)}</b></p>`}
    <p id="a-dif" class="chico">${!pagar && S.accion === 'pago' ? difTexto(sm, sm - suma(marcadas, c => c.costo)) : ''}</p><label for="a-medio">${pagar ? '¿De dónde salió la plata?' : '¿A qué cuenta entró la plata?'}</label><select id="a-medio">${opciones(real().map(m => m.nombre), pagar ? '' : real().find(m => m.tipo === 'banco')?.nombre)}</select><p><button class="principal ancho" data-a="confirmar-abono">Guardar pago</button></p></div>`;
  return `<h1>${pagar ? 'Lo que debe la tienda' : 'Lo que le deben a la tienda'}</h1>${dueno() ? `<div class="precio">${plata(t)}</div>` : ''}
  ${pagar ? (S.accion === 'deuda' ? `<div class="caja"><h2>Deuda nueva</h2>${campo('u-quien', '¿A quién se le debe?')}${campoPlata('u-total', '¿Cuánto?')}<div class="fila">${campo('u-doc', 'Número de factura')}${campo('u-vence', '¿Cuándo hay que pagarla?', '', 'type="date"')}</div><p class="fila"><button data-a="cancelar">Cancelar</button><button class="principal" data-a="confirmar-deuda">Guardar</button></p></div>` : '<p><button data-a="accion" data-q="deuda">Anotar una deuda nueva</button></p>') : '<p class="suave">Marca las que ya pagaron y dime cuánto entró.</p>'}
  ${grupos.map(([q, cs]) => `<details ${grupos.length < 4 || cs.some(c => S.marcadas.includes(c.id)) ? 'open' : ''}><summary><span class="txt"><b>${esc(q)}</b><span class="chico suave">${cs.length} ${cs.length === 1 ? 'factura' : 'facturas'}</span></span>${dueno() ? `<b>${plata(suma(cs, c => c.saldo))}</b>` : ''}</summary>
    <ul class="lista">${cs.map(c => { const viejo = pagar ? c.vence && c.vence < hoy() : !c.vence ? (new Date(hoy()) - new Date(c.fecha)) / 864e5 > 30 : c.vence < hoy(); return `<li><label class="marca"><input type="checkbox" data-marca="${c.id}" ${S.marcadas.includes(c.id) ? 'checked' : ''}><span class="txt"><b>${plata(c.saldo)}</b><span class="chico suave">${c.venta ? `Venta ${c.venta}` : c.documento ? `Factura ${esc(c.documento)}` : 'Sin número'} · ${dia(c.fecha)}${c.saldo < c.total ? ` · de ${plata(c.total)}` : ''}${c.nota && !c.nota.startsWith('Saldo de Alegra') ? ` · ${esc(c.nota)}` : ''}</span></span>${viejo ? `<span class="chico mal">${c.vence ? 'Venció ' + dia(c.vence) : 'Más de 30 días'}</span>` : c.vence ? `<span class="chico">Para el ${dia(c.vence)}</span>` : ''}</label></li>`; }).join('')}</ul></details>`).join('')}
  ${marcadas.length ? `<div class="caja pegado"><b class="txt">Marcaste ${plata(sm)}</b><button class="principal" data-a="accion" data-q="pago">Registrar pago</button></div>` : ''}`;
}
const difTexto = (debe, entro) => entro < debe ? `Los ${plata(debe - entro)} que faltan quedan como descuento.` : entro > debe ? 'Es más de lo que marcaste.' : '';

const mesNav = () => `<div class="mes"><button data-a="mes" data-n="-1" aria-label="Mes anterior">‹</button><b>${mesDe(S.mes)}</b><button data-a="mes" data-n="1" aria-label="Mes siguiente" ${S.mes >= hoy().slice(0, 8) + '01' ? 'disabled' : ''}>›</button></div>`;
export function vGastos() {
  const { fijos, gastos } = G.X, activos = fijos.filter(f => f.activo), pagado = suma(activos, f => Math.min(f.pagado, f.valor)), tot = suma(activos, f => f.valor);
  const ed = S.accion === 'fijo' && (fijos.find(f => f.id === S.item) || { id: '', nombre: '', valor: '', dia: '', activo: true });
  return `<h1>Gastos</h1>${mesNav()}
  <h2>Fijos del mes: ${plata(tot)}</h2><p class="suave">${pagado >= tot ? 'Todo está pagado.' : `Falta pagar ${plata(tot - pagado)}.`}</p>
  ${ed ? `<div class="caja">${campo('f-nombre', 'Gasto', ed.nombre)}<div class="fila">${campoPlata('f-valor', 'Valor al mes', ed.valor)}${campo('f-dia', 'Día de pago', ed.dia || '', 'inputmode="numeric"')}</div><p class="fila"><button data-a="cancelar">Cancelar</button>${ed.id ? '<button data-a="quitar-fijo">Quitar</button>' : ''}<button class="principal" data-a="guardar-fijo">Guardar</button></p></div>` : ''}
  <ul class="lista">${activos.map(f => `<li class="item"><button class="txt enlace" data-a="editar-fijo" data-id="${f.id}"><b>${esc(f.nombre)}</b><span class="chico suave">${plata(f.valor)}${f.dia ? ` · día ${f.dia}` : ''}${f.pagado && f.pagado < f.valor ? ` · pagado ${plata(f.pagado)}` : ''}</span></button>${f.pagado >= f.valor ? '<span class="hay">Pagado</span>' : `<button class="pagar" data-a="pagar-fijo" data-id="${f.id}">Pagar</button>`}</li>`).join('')}</ul>
  <p><button data-a="editar-fijo" data-id="">Agregar un gasto fijo</button></p>
  <h2>Anotar un gasto</h2><div class="caja" id="form-gasto"><div class="fila">${campo('g-cat', '¿Qué fue?', S.gasto?.nombre || '', 'list="cats"')}${campoPlata('g-valor', '¿Cuánto?', S.gasto?.valor || '')}</div><datalist id="cats">${['Envíos', 'Publicidad', 'Bolsas y aseo', 'Arreglos', 'Transporte'].map(x => `<option value="${x}">`).join('')}</datalist>
    <div class="fila"><div><label for="g-medio">¿De dónde salió?</label><select id="g-medio">${opciones(real().map(m => m.nombre))}</select></div>${campo('g-fecha', 'Fecha', hoy(), `type="date" max="${hoy()}"`)}</div>${campo('g-nota', 'Detalle')}
    <label for="g-tipo">¿De quién es?</label><select id="g-tipo"><option value="">De la tienda</option><option value="1">Personal o de la casa (no se cuenta como gasto de la tienda)</option></select>
    <p><button class="principal ancho" data-a="guardar-gasto">Guardar gasto</button></p></div>
  <h2>Lo que salió en ${mesDe(S.mes)}</h2>${gastos.length ? `<ul class="lista">${gastos.map(g => `<li class="item"><span class="txt"><b class="${g.corregido ? 'tachado' : ''}">${esc(g.categoria)}</b><span class="chico suave">${dia(g.fecha)} · ${esc(g.medio)}${g.nota ? ' · ' + esc(g.nota) : ''}${g.clase === 'personal' ? ' · Personal' : ''}</span></span><b class="${g.corregido ? 'tachado' : ''}">${plata(g.valor)}</b>${g.corregido ? '' : `<button data-a="revertir" data-id="${g.id}">Quitar</button>`}</li>`).join('')}</ul>` : '<p class="suave">No hay gastos anotados este mes.</p>'}`;
}

export function resultado(r) {
  const netas = r.ventas - r.devoluciones, bruta = netas - r.costo, gastos = suma(r.gastos, g => g.valor), res = bruta - r.financieras - gastos - r.ajustes, margen = pct(bruta - r.financieras, netas);
  return { netas, bruta, gastos, res, margen, equilibrio: margen > 0 ? Math.round(r.fijos / (margen / 100)) : null };
}
export function vReportes() {
  const { r, com } = G.X, x = resultado(r), f = (t, n, c = '') => `<dt class="${c}">${t}</dt><dd class="${c}">${plata(n)}</dd>`, lista = (l, k = 'valor') => l.length ? l.map(y => barra(y.nombre, y[k], Math.max(...l.map(z => z[k])))).join('') : '<p class="suave">Sin datos este mes.</p>';
  const dias = Object.fromEntries(r.dias.map(d => [d.dia, d.valor])), ult = +finMes(S.mes).slice(8), max = Math.max(1, ...r.dias.map(d => d.valor));
  return `<h1>Resultados</h1>${mesNav()}
  <div class="caja"><h2>${x.res >= 0 ? 'La tienda va ganando' : 'La tienda va perdiendo'}</h2><div class="precio ${x.res >= 0 ? 'hay' : 'mal'}">${plata(x.res)}</div>
    <dl>${f('Ventas', r.ventas)}${r.devoluciones ? f('Devoluciones', -r.devoluciones) : ''}${f('Costo de lo vendido', -r.costo)}${f('Ganancia antes de gastos', x.bruta, 'fuerte')}${r.financieras ? f('Lo que cobraron Addi, tarjetas y otros', -r.financieras) : ''}${f('Gastos anotados', -x.gastos)}${r.ajustes ? f('Mercancía perdida o ajustada', -r.ajustes) : ''}${f('Resultado', x.res, 'fuerte')}</dl>
    ${r.sin_costo ? `<p class="aviso2">Hay ${plata(r.sin_costo)} en ventas de productos sin costo. El resultado real es menor. Ponles el costo en su ficha.</p>` : ''}
    <p class="chico suave">Solo cuenta los gastos que ya anotaste.${r.personal ? ` Lo personal (${plata(r.personal)}) va aparte.` : ''}${r.descuentos ? ` Diste ${plata(r.descuentos)} en descuentos.` : ''}${r.consignacion ? ` De la consignación hay que entregar ${plata(r.consignacion)}.` : ''}</p></div>
  <div class="caja"><h2>¿Cuánto hay que vender para no perder?</h2>${x.equilibrio ? `<div class="precio">${plata(x.equilibrio)}</div><p>Es lo que cubre los gastos fijos de ${plata(r.fijos)}, con una ganancia de ${String(x.margen).replace('.', ',')}% por venta.</p><div class="meta"><i style="width:${Math.min(100, x.netas / x.equilibrio * 100)}%"></i></div><p class="chico">${x.netas >= x.equilibrio ? 'Ya lo pasaste este mes.' : `Faltan ${plata(x.equilibrio - x.netas)}.`}</p>` : '<p class="suave">Se calcula apenas haya ventas con costo.</p>'}</div>
  <div class="caja"><h2>Ventas por día</h2><div class="dias" role="img" aria-label="Ventas de cada día del mes">${Array.from({ length: ult }, (_, i) => { const d = S.mes.slice(0, 8) + String(i + 1).padStart(2, '0'), v = dias[d] || 0; return `<span title="${dia(d)}: ${plata(v)}"><i style="height:${Math.max(0, v / max * 100)}%"></i></span>`; }).join('')}</div><div class="eje"><span>1</span><span>${Math.round(ult / 2)}</span><span>${ult}</span></div><p class="chico suave">El mejor día: ${r.dias.length ? `${dia(r.dias.reduce((a, b) => b.valor > a.valor ? b : a).dia)}, ${plata(max)}` : 'todavía no hay'}. ${r.cuantas} ventas en el mes.</p></div>
  <div class="caja"><h2>Quién vendió</h2>${com.filter(c => c.ventas).length ? com.filter(c => c.ventas).map(c => barra(c.nombre, c.ventas, com[0].ventas, `${plata(c.ventas)}${c.comision ? ` · ganó bono de ${plata(c.comision)}` : ''}`)).join('') : '<p class="suave">Sin ventas este mes.</p>'}</div>
  <div class="caja"><h2>Cómo pagaron</h2>${lista(r.medios)}</div>
  <div class="caja"><h2>Qué se vende más</h2>${r.productos.length ? r.productos.map(p => barra(`${p.nombre} (${p.unidades})`, p.valor, r.productos[0].valor)).join('') : '<p class="suave">Sin ventas este mes.</p>'}</div>
  <div class="caja"><h2>Por tipo de producto</h2>${lista(r.categorias)}</div>
  ${r.gastos.length ? `<div class="caja"><h2>En qué se fue la plata</h2>${lista(r.gastos)}</div>` : ''}
  <div class="caja"><h2>Cómo está la tienda hoy</h2><dl>${f('Mercancía contada o ingresada, al costo', r.inventario.valor)}${f('Le deben a la tienda', r.cobrar)}${f('La tienda debe', -r.pagar)}</dl>${r.alegra.valor ? `<p class="chico suave">Alegra decía ${plata(r.alegra.valor)} en mercancía (${r.alegra.unidades} unidades). Se compara cuando termine el conteo.</p>` : ''}</div>
  ${r.quietos.length ? `<div class="caja"><h2>Mercancía quieta: más de 60 días sin moverse</h2><ul class="plana">${r.quietos.map(q => `<li><span>${esc(q.nombre)} (${q.unidades})</span><b>${q.valor ? plata(q.valor) : 'Sin costo'}</b></li>`).join('')}</ul></div>` : ''}
  <p class="fila"><button data-a="copiar-reporte">Copiar para Excel</button></p>`;
}

const cambiados = () => G.D.productos.filter(p => p.slug && !p.slug.startsWith('remate-') && p.activo && p.precio && (p.precio !== p.publicado || (p.desde || p.precio) !== p.desde_publicado));
export function vPrecios() {
  const l = cambiados(), sin = G.D.productos.filter(p => p.activo && !p.precio), sc = G.D.productos.filter(p => p.activo && !p.costo && !p.consignacion), item = p => `<li><button data-a="abrir" data-id="${p.id}">${mini(p)}<span class="txt"><b>${esc(p.nombre)}</b><span class="chico suave">${esc(p.cat)}</span></span></button></li>`;
  return `<h1>Precios del catálogo</h1>${l.length ? `<p>Estos precios cambiaron aquí y el catálogo todavía muestra el viejo.</p><ul class="lista">${l.map(p => `<li class="item">${mini(p)}<span class="txt"><b>${esc(p.nombre)}</b><span class="chico">Antes ${precio(p.publicado)}, ahora <b class="linea">${p.desde < p.precio ? `desde ${plata(p.desde)}` : plata(p.precio)}</b></span></span></li>`).join('')}</ul>
    <p><button class="principal ancho grande" data-a="publicar">Publicar ${l.length} ${l.length === 1 ? 'precio' : 'precios'}</button></p>${G.M.prueba ? '<p class="chico suave">En esta prueba no cambia el catálogo real.</p>' : ''}` : '<p>El catálogo tiene los mismos precios que la tienda. Para cambiar uno, abre el producto en Buscar.</p>'}<p class="chico suave">Los de remate tienen promoción de 2 pares y no se cambian desde aquí: pídeselo a Claude.</p>
  ${sin.length ? `<h2>Sin precio: ${sin.length}</h2><ul class="lista">${sin.map(item).join('')}</ul>` : ''}${sc.length ? `<h2>Sin costo: ${sc.length}</h2><ul class="lista">${sc.map(item).join('')}</ul>` : ''}`;
}

export function vEquipo() {
  const { com, factores } = G.X, R = { dueno: 'Dueño', administrador: 'Administrador', vendedor: 'Vendedor' };
  if (!dueno()) return `<h1>Mi cuenta</h1>${cuenta(factores)}`;
  return `<h1>Equipo</h1>${S.codigoNuevo ? `<div class="caja aviso2"><b>Código para ${esc(S.codigoNuevo.nombre)}</b><div class="precio">${esc(S.codigoNuevo.codigo)}</div><p>Dáselo solo a esa persona. Abre la página, toca “Tengo un código” y crea su clave. Sirve una vez y dura 3 días.</p><button data-a="codigo-visto">Listo</button></div>` : ''}
  ${G.D.equipo.map(p => { const m = com.find(c => c.id === p.id) || {}, ab = S.accion === 'persona' && S.item === p.id; return `<div class="caja"><div class="cab"><div class="txt"><b>${esc(p.nombre)}</b><span class="chico suave">${R[p.rol]}${p.activo ? '' : ' · Sin acceso'}${m.meta ? ` · Meta ${plata(m.meta)}` : ''}${m.bono ? ` · Bono ${plata(m.bono)}` : ''}</span></div>${ab ? '' : `<button data-a="persona" data-id="${p.id}">Cambiar</button>`}</div>
    ${ab ? `${p.rol === 'dueno' ? '' : `<label for="e-rol">Permiso</label><select id="e-rol"><option value="vendedor" ${p.rol === 'vendedor' ? 'selected' : ''}>Vendedor: solo ventas</option><option value="administrador" ${p.rol === 'administrador' ? 'selected' : ''}>Administrador: ventas, caja y mercancía, sin costos</option><option value="" ${p.activo ? '' : 'selected'}>Sin acceso</option></select>`}
    <div class="fila">${campoPlata('e-meta', 'Meta de ventas al mes', m.meta)}${campoPlata('e-bono', 'Bono si cumple', m.bono)}</div>
    ${G.M.prueba || p.rol === 'dueno' ? '' : campo('e-clave', 'Contraseña nueva, solo si la olvidó', '', 'type="password" autocomplete="new-password"')}
    <p class="fila"><button data-a="cancelar">Cancelar</button><button class="principal" data-a="guardar-persona">Guardar</button></p>` : ''}</div>`; }).join('')}
  <h2>Agregar a alguien</h2><div class="caja">${campo('i-nombre', 'Nombre')}<label for="i-rol">Permiso</label><select id="i-rol"><option value="vendedor">Vendedor</option><option value="administrador">Administrador</option></select><p><button class="principal ancho" data-a="invitar">Crear código de entrada</button></p></div>
  <h2>Descuentos</h2><div class="caja">${campo('e-dto', '¿Hasta cuánto puede rebajar un vendedor? (%)', String(G.A.descuento).replace('.', ','), 'inputmode="decimal"')}<p class="chico suave">Un producto de $100.000 lo podría dejar en ${plata(1e5 * (100 - G.A.descuento) / 100)}. Tú y el administrador no tienen tope.</p><p><button data-a="guardar-descuento">Guardar</button></p></div>
  <h2>Medios de pago</h2><p class="suave">El porcentaje es lo que descuentan de cada venta.</p><div class="caja">${G.D.medios.filter(m => !['caja', 'guardado'].includes(m.tipo)).map(m => `<div class="medio"><label><input type="checkbox" data-medio-activo="${esc(m.nombre)}" ${m.activo ? 'checked' : ''}> ${esc(m.nombre)}</label><input aria-label="Porcentaje de ${esc(m.nombre)}" inputmode="decimal" data-medio-pct="${esc(m.nombre)}" value="${String(m.pct).replace('.', ',')}"><span>%</span></div>`).join('')}<p><button data-a="guardar-medios">Guardar medios</button></p></div>
  ${cuenta(factores)}`;
}
function cuenta(factores) {
  if (G.M.prueba) return '';
  return `<h2>Mi cuenta</h2><div class="caja">${dueno() ? (factores.length ? '<p class="hay">El código de seguridad está activo.</p>' : S.qr ? `<p>1. Abre Google Authenticator en tu celular y escanea este cuadro.</p><img class="qr" alt="Código para Google Authenticator" src="${esc(S.qr.qr)}"><p class="chico">Si estás en el mismo celular, copia esta clave en la aplicación: <b class="clave">${esc(S.qr.secreto)}</b></p>${campo('q-codigo', '2. Escribe el número de 6 cifras', '', 'inputmode="numeric" autocomplete="one-time-code"')}<p><button class="principal ancho" data-a="confirmar-2">Activar</button></p>` : '<p><b>Protege tus costos y reportes.</b> Además de la clave, te pide un número que solo sale en tu celular.</p><p><button class="principal ancho" data-a="activar-2">Activar código de seguridad</button></p>') : ''}
    ${campo('q-clave', 'Cambiar mi contraseña', '', 'type="password" autocomplete="new-password" placeholder="Mínimo 10 letras o números"')}<p class="fila"><button data-a="cambiar-clave">Cambiar contraseña</button><button data-a="salir">Salir</button></p></div>`;
}

export const acciones = {
  accion(d) { S.accion = d.q || null; pintar(); if (['pago', 'abono'].includes(d.q)) scrollTo(0, 0); },
  'confirmar-cierre': () => hacer(async rpc => { const d = await rpc('cerrar_caja', { n: S.negocio, p_contado: $('#k-contado').value.trim() === '' ? null : numero($('#k-contado').value), p_retirado: numero($('#k-retirado').value), p_nota: $('#k-nota').value }); S.accion = null; return d; }, 'Caja cerrada'),
  'confirmar-abrir': () => hacer(async rpc => { await rpc('abrir_caja', { n: S.negocio, p_contado: $('#k-contado').value.trim() === '' ? null : numero($('#k-contado').value), p_nota: $('#k-nota')?.value || null }); S.accion = null; }, 'Caja abierta'),
  'tipo-gasto'(d) { const v = $('#k-valor').value, t = $('#k-nota').value; S.item = d.g; pintar(); $('#k-valor').value = v; $('#k-nota').value = t; },
  'confirmar-gasto': () => hacer(async rpc => { if (!GASTOS.includes(S.item)) throw Error('Toca en qué se gastó'); await rpc('gasto_caja', { n: S.negocio, p_valor: numero($('#k-valor').value), p_categoria: S.item, p_nota: $('#k-nota').value }); S.accion = S.item = null; }, 'Gasto anotado'),
  'confirmar-mover': () => hacer(async rpc => { await rpc('movimiento_caja', { n: S.negocio, p_clase: $('#k-que').value, p_valor: numero($('#k-valor').value), p_nota: $('#k-nota').value }); S.accion = null; }, 'Anotado'),
  async cuenta(d) { S.cuenta = d.c || null; S.accion = null; S.mes = hoy().slice(0, 8) + '01'; await cargar(); pintar(); scrollTo(0, 0); },
  'confirmar-traslado': () => hacer(async rpc => { await rpc('trasladar', { n: S.negocio, p_de: S.cuenta, p_a: $('#t-a').value, p_valor: numero($('#t-valor').value), p_nota: $('#t-nota').value, p_fecha: $('#t-fecha').value || null }); S.accion = null; }, 'Traslado guardado'),
  'confirmar-cuadre': () => hacer(async rpc => { await rpc('cuadrar_cuenta', { n: S.negocio, p_cuenta: S.cuenta, p_real: $('#t-real').value.trim() === '' ? null : numero($('#t-real').value), p_nota: $('#t-nota')?.value || null }); S.accion = null; }, 'Listo, la cuenta quedó cuadrada'),
  'guardar-plazos': () => hacer(async rpc => { for (const i of document.querySelectorAll('[data-plazo]')) if (numero(i.value)) await rpc('guardar_plazo', { n: S.negocio, p_medio: i.dataset.plazo, p_dias: numero(i.value) }); }, 'Guardado'),
  'guardar-descuento': () => hacer(rpc => rpc('guardar_descuento', { n: S.negocio, p_pct: decimal($('#e-dto').value) }), 'Guardado'),
  'guardar-destinos': () => hacer(async rpc => { for (const i of document.querySelectorAll('[data-destino]')) { const d = G.X.b.destinos.find(d => d.medio === i.dataset.destino); if (i.value.trim() !== d.cuenta) await rpc('guardar_destino', { n: S.negocio, p_medio: d.medio, p_cuenta: i.value }); } }, 'Guardado'),
  'confirmar-abono': () => hacer(async rpc => {
    const l = G.X.filter(c => S.marcadas.includes(c.id)), medio = $('#a-medio').value, v = $('#a-valor'), r = $('#a-recibido');
    if (r) await rpc('abonar_varias', { p_cuentas: l.map(c => c.id), p_recibido: numero(r.value), p_medio: medio });
    else if (l.length === 1) await rpc('abonar', { p_cuenta: l[0].id, p_valor: numero(v.value), p_medio: medio });
    else await rpc('abonar_varias', { p_cuentas: l.map(c => c.id), p_recibido: suma(l, c => c.saldo), p_medio: medio });
    S.marcadas = []; S.accion = null;
  }, 'Pago guardado'),
  'confirmar-deuda': () => hacer(async rpc => { await rpc('nueva_cuenta', { n: S.negocio, p_tipo: 'pagar', p_tercero: $('#u-quien').value, p_total: numero($('#u-total').value), p_documento: $('#u-doc').value, p_vence: $('#u-vence').value || null }); S.accion = null; }, 'Deuda anotada'),
  async mes(d) { S.mes = otroMes(S.mes, +d.n); S.accion = null; await cargar(); pintar(); },
  'pagar-fijo'(d) { const f = G.X.fijos.find(f => f.id === d.id); S.gasto = { fijo: f.id, nombre: f.nombre, valor: f.valor - f.pagado }; pintar(); $('#form-gasto').scrollIntoView({ block: 'center' }); toast('Revisa de dónde salió la plata y guarda'); },
  'editar-fijo'(d) { S.accion = 'fijo'; S.item = d.id; pintar(); $('#f-nombre').scrollIntoView({ block: 'center' }); },
  'guardar-fijo': () => fijo(true), 'quitar-fijo': () => fijo(false),
  'guardar-gasto': () => hacer(async rpc => { const g = S.gasto; await rpc('registrar_gasto', { n: S.negocio, p_valor: numero($('#g-valor').value), p_categoria: $('#g-cat').value, p_nota: $('#g-nota').value, p_medio: $('#g-medio').value, p_fecha: $('#g-fecha').value || null, p_fijo: g && g.nombre === $('#g-cat').value.trim() ? g.fijo : null, p_personal: !!$('#g-tipo').value }); S.gasto = null; }, 'Gasto guardado'),
  revertir: d => hacer(rpc => rpc('revertir', { p_id: d.id }), 'Corregido. Queda el rastro.'),
  async 'copiar-reporte'() {
    const { r, com } = G.X, x = resultado(r), t = [['Mes', S.mes.slice(0, 7)], ['Ventas', r.ventas], ['Devoluciones', r.devoluciones], ['Costo', r.costo], ['Ganancia antes de gastos', x.bruta], ['Addi, tarjetas y otros', r.financieras], ...r.gastos.map(g => ['Gasto: ' + g.nombre, g.valor]), ['Ajustes de mercancía', r.ajustes], ['Resultado', x.res], ['Ventas de productos sin costo', r.sin_costo], ['Gastos fijos', r.fijos], ...r.medios.map(m => ['Pagaron con ' + m.nombre, m.valor]), ...com.map(c => ['Vendió ' + c.nombre, c.ventas]), ['Por cobrar', r.cobrar], ['Por pagar', r.pagar]];
    try { await navigator.clipboard.writeText(t.map(l => l.join('\t')).join('\n')); toast('Copiado. Pégalo en Excel.'); } catch { throw Error('Este navegador no deja copiar'); }
  },
  publicar: () => hacer(rpc => rpc('publicar_precios', { n: S.negocio, p_productos: cambiados().map(p => p.id) }), 'Listo. El catálogo ya tiene los precios nuevos.'),
  persona(d) { S.accion = 'persona'; S.item = d.id; pintar(); },
  'guardar-persona': () => hacer(async rpc => {
    const p = G.D.equipo.find(p => p.id === S.item), rol = $('#e-rol')?.value, clave = $('#e-clave')?.value;
    if (rol !== undefined && (rol !== p.rol || !p.activo)) await rpc('cambiar_miembro', { n: S.negocio, p_user: p.id, p_rol: rol || p.rol, p_activo: !!rol });
    await rpc('guardar_meta', { n: S.negocio, p_user: p.id, p_meta: numero($('#e-meta').value), p_pct: 0, p_bono: numero($('#e-bono').value) });
    if (clave) await G.M.claveDe(p.id, clave, S.negocio);
    S.accion = null;
  }, 'Guardado'),
  invitar: () => hacer(async rpc => { const nombre = $('#i-nombre').value.trim(); S.codigoNuevo = { nombre, codigo: await rpc('invitar', { n: S.negocio, p_nombre: nombre, p_rol: $('#i-rol').value }) }; scrollTo(0, 0); }),
  'codigo-visto'() { S.codigoNuevo = null; pintar(); },
  'guardar-medios': () => hacer(async rpc => { for (const i of document.querySelectorAll('[data-medio-pct]')) { const m = G.D.medios.find(m => m.nombre === i.dataset.medioPct), a = document.querySelector(`[data-medio-activo="${CSS.escape(m.nombre)}"]`).checked, x = decimal(i.value); if (x !== +m.pct || a !== m.activo) await rpc('guardar_medio', { n: S.negocio, p_nombre: m.nombre, p_tipo: m.tipo, p_pct: x, p_activo: a }); } }, 'Guardado'),
  'activar-2': () => hacer(async () => { S.qr = await G.M.activar2(); }),
  'confirmar-2': () => hacer(async () => { await G.M.verificar2(S.qr.id, $('#q-codigo').value.trim()); S.qr = null; }, 'Código de seguridad activo'),
  'cambiar-clave': () => hacer(async () => { const c = $('#q-clave').value; if (c.length < 10) throw Error('Mínimo 10 letras o números'); await G.M.clave(c); }, 'Contraseña cambiada'),
};
const decimal = s => +String(s).replace(',', '.') || 0;
const fijo = activo => hacer(async rpc => { const d = numero($('#f-dia').value); await rpc('guardar_fijo', { n: S.negocio, p_id: S.item || null, p_nombre: $('#f-nombre').value, p_valor: numero($('#f-valor').value), p_dia: d >= 1 && d <= 31 ? d : null, p_activo: activo }); S.accion = null; }, 'Guardado');
export function escribir(t) {
  if (t.id === 't-real') { const c = G.X.b.cuentas.find(c => c.cuenta === S.cuenta), d = numero(t.value) - c.saldo; $('#t-dif').textContent = !c.abierta ? '' : d ? `${d < 0 ? 'Falta' : 'Sobra'} ${plata(Math.abs(d))}` : 'Cuadra'; $('#t-dif').className = d ? 'mal' : 'hay'; }
  if (t.id === 'k-contado' && G.X.desde) { const d = numero(t.value) - G.X.esperado; $('#k-dif').textContent = d ? `${d < 0 ? 'Falta' : 'Sobra'} ${plata(Math.abs(d))}` : 'Cuadra'; $('#k-dif').className = d ? 'mal' : 'hay'; }
if (t.id === 'a-recibido') $('#a-dif').textContent = difTexto(suma(G.X.filter(c => S.marcadas.includes(c.id)), c => c.saldo), numero(t.value));
  if (t.dataset.marca) { S.marcadas = t.checked ? [...S.marcadas, t.dataset.marca] : S.marcadas.filter(x => x !== t.dataset.marca); S.accion = null; const y = scrollY; pintar(); scrollTo(0, y); }
}
