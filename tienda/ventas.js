// Vender, encargos y lista de ventas.
import { $, G, S, esc, plata, precio, plano, numero, uno, buscarV, total, colores, nombreV, mandas, dueno, persona, medios, cobran, toast, mini, linea, buscador, campo, campoPlata, chipsMedio, hace, hoy, masDias, dia, suma, whatsapp, carritoVacio, barra } from './base.js?v=5d99c3a6';
import { escaner } from './escaner.js?v=5d99c3a6';
import { hacer, pintar, ir, cargar } from './app.js?v=5d99c3a6';
import { datalist } from './inventario.js?v=5d99c3a6';

const C = () => S.carrito;
const totalC = () => suma(C().items, i => i.precio * i.cantidad);
const falta = () => totalC() - suma(C().pagos, p => p.valor);
const ORDEN = { favor: 'Saldo a favor' };

export function vVender() {
  const c = C(), p = c.producto && uno(c.producto);
  if (c.paso === 'hecho') return vHecho();
  if (c.paso === 'cobrar' && c.items.length) return vCobrar();
  if (p) return elegir(p);
  const n = suma(c.items, i => i.cantidad);
  return `<h1>Vender</h1>${c.items.length ? `<ul class="lista">${c.items.map((i, k) => { const q = uno(i.producto); return `<li class="item">${mini(q)}<span class="txt">${linea(q, i)}${i.encargo ? '<span class="sello">Encargo</span>' : ''}</span>
      <span class="paso"><button data-a="c-menos" data-k="${k}" aria-label="Quitar uno">−</button><b>${i.cantidad}</b><button data-a="c-mas" data-k="${k}" aria-label="Agregar uno">+</button></span>
      <label class="preciof">Precio<input inputmode="numeric" data-plata data-precio="${k}" value="${i.precio ? i.precio.toLocaleString('es-CO') : ''}"></label></li>`; }).join('')}</ul>
    <div class="totalv"><span>${n} ${n === 1 ? 'producto' : 'productos'}</span><b id="total">${plata(totalC())}</b></div>
    <p class="fila"><button data-a="vaciar">Borrar todo</button><button class="principal" data-a="cobrar">Cobrar</button></p><h2>Agregar otro</h2>` : ''}
    ${escaner()}${buscador(c.items.length ? 'O búscalo' : 'O escribe el nombre')}`;
}
function elegir(p) {
  const c = C(), cs = colores(p);
  const bloque = color => `<div class="tallas">${p.tallas.map(t => { const v = buscarV(p, color, t), n = Math.max(0, v?.existencia || 0), no = !c.encargo && v?.contada && !n;
    return `<button class="talla ${n ? 'si' : ''}" data-a="agregar" data-t="${esc(t)}" data-c="${esc(color)}" ${no ? 'disabled' : ''}><b>${esc(t)}</b><span>${n ? `Hay ${n}` : v?.contada ? 'No hay' : 'Sin contar'}</span></button>`; }).join('')}</div>`;
  return `<button data-a="volver">Volver</button><div class="caja"><div class="cab">${mini(p, 1)}<div><h1>${esc(p.nombre)}</h1><div class="precio">${precio(p.precio)}</div>${p.desde < p.precio ? `<p class="chico">Algunos colores desde ${plata(p.desde)}</p>` : ''}</div></div>
    <div class="doble"><button data-a="modo" data-e="" aria-pressed="${!c.encargo}">Se lo lleva ya</button><button data-a="modo" data-e="1" aria-pressed="${c.encargo}">Es encargo</button></div>
    ${!c.encargo ? cs.filter(x => p.variantes.some(v => v.color === x)).map(x => `<h2>${esc(x || 'Toca la talla')}</h2>${bloque(x)}`).join('') : ''}
    ${c.encargo || !cs.length || !p.variantes.some(v => v.contada) ? `<h2>${cs.length && !c.encargo ? 'Otro color' : 'Color y talla'}</h2>${campo('color', 'Color', c.color, 'list="colores" placeholder="Déjalo vacío si no tiene"')}${datalist(p)}<p></p><div class="chips">${p.tallas.map(t => `<button data-a="agregar" data-t="${esc(t)}">${t === 'Única' ? 'Agregar' : esc(t)}</button>`).join('')}</div>` : ''}</div>`;
}
export function agregarVenta(p, color, talla, encargo = false) {
  const c = C(), i = c.items.find(i => i.producto === p.id && plano(i.color) === plano(color) && i.talla === talla && i.encargo === encargo), v = buscarV(p, color, talla);
  if (!encargo && v?.contada && v.existencia <= (i?.cantidad || 0)) throw Error(v.existencia > 0 ? `De esa talla solo hay ${v.existencia}` : 'De esa talla no hay en la tienda. Véndela como encargo.');
  if (i) i.cantidad++; else c.items.push({ producto: p.id, color, talla, cantidad: 1, precio: p.precio || 0, encargo });
  if (c.paso === 'hecho') c.paso = 'lista';
  Object.assign(c, { producto: null, color: '', encargo: false, pagos: [] }); S.busca = ''; pintar(); scrollTo(0, 0); toast('Agregado');
}
function vCobrar() {
  const c = C(), enc = c.items.some(i => i.encargo), t = totalC(), f = falta(), efe = c.pagos.find(p => medios(m => m.tipo === 'caja' && m.nombre === p.medio).length);
  return `<button data-a="paso" data-p="lista">Volver</button><h1>Cobrar ${plata(t)}</h1>
  ${mandas() ? `<label for="vendedor">¿Quién vendió?</label><select id="vendedor">${G.D.equipo.filter(p => p.activo).map(p => `<option value="${p.id}" ${(c.vendedor || G.D.yo) === p.id ? 'selected' : ''}>${esc(p.nombre)}</option>`).join('')}</select>` : ''}
  <h2>¿Cómo paga?</h2>${chipsMedio(cobran(), 'medio', c.pagos.map(p => p.medio))}
  ${G.D.favor.length ? `<label for="favor">Usar saldo a favor</label><select id="favor"><option value="">No</option>${G.D.favor.map(x => `<option value="${x.id}">${esc(x.tercero)}: ${plata(x.saldo)}</option>`).join('')}</select>` : ''}
  ${c.pagos.map((p, k) => `<div class="pago"><label for="pago-${k}">${esc(p.medio)}</label><input id="pago-${k}" inputmode="numeric" data-plata data-pago="${k}" value="${p.valor ? p.valor.toLocaleString('es-CO') : ''}"><button data-a="quitar-pago" data-k="${k}" aria-label="Quitar">×</button></div>`).join('')}
  <p id="falta" class="${f ? 'mal' : 'hay'}">${textoFalta(f)}</p>
  ${efe ? `<div class="fila">${campoPlata('recibe', '¿Con cuánto paga?', c.recibe)}<div><label>Devuelta</label><p class="precio chica" id="devuelta">${plata(Math.max(0, numero(c.recibe) - efe.valor))}</p></div></div>` : ''}
  <h2>Cliente</h2><p class="chico suave">${enc ? 'En los encargos el nombre es obligatorio.' : 'Opcional, sirve para cambios y para enviar el recibo.'}</p>
  <div class="fila">${campo('cliente', 'Nombre', c.cliente)}${campo('telefono', 'WhatsApp', c.telefono, 'inputmode="tel"')}</div>
  ${enc ? campo('entrega', '¿Para cuándo?', c.entrega, `type="date" min="${hoy()}"`) : ''}
  ${campo('nota', 'Nota', c.nota)}${mandas() ? campo('factura', 'Número de factura electrónica, si se hizo', c.factura) : ''}
  <p><button class="principal ancho grande" data-a="guardar-venta">Guardar venta</button></p>`;
}
const textoFalta = f => f > 0 ? `Falta ${plata(f)}` : f < 0 ? `Sobran ${plata(-f)}` : 'Pago completo';
function recibo(v) {
  return `TRIBALL, recibo ${v.numero}\n${v.items.map(i => `${i.cantidad} × ${uno(i.producto)?.nombre || ''} ${nombreV(i)}: ${plata(i.precio * i.cantidad)}${i.encargo ? ' (encargo)' : ''}`).join('\n')}\nTotal: ${plata(v.total)}${v.saldo ? `\nSaldo pendiente: ${plata(v.saldo)}` : ''}\nGracias por tu compra.`;
}
function vHecho() {
  const v = C().hecho, w = whatsapp(v.telefono, recibo(v));
  return `<div class="listo"><h1>Venta ${v.numero} guardada</h1><div class="precio">${plata(v.total)}</div>${v.saldo ? `<p>Queda debiendo ${plata(v.saldo)}</p>` : ''}${v.devuelta ? `<p>Devuelta: <b>${plata(v.devuelta)}</b></p>` : ''}</div>
    <p class="fila"><button data-a="copiar-recibo">Copiar recibo</button>${w ? `<a class="boton" href="${esc(w)}" target="_blank" rel="noopener">Enviar por WhatsApp</a>` : ''}</p>
    <p><button class="principal ancho grande" data-a="otra-venta">Nueva venta</button></p>`;
}

export function vEncargos() {
  const l = G.X;
  return `<h1>${l.length ? `${l.length} ${l.length === 1 ? 'encargo' : 'encargos'} por entregar` : 'No hay encargos pendientes'}</h1>
  ${l.map(e => { const p = uno(e.producto), tarde = e.entrega && e.entrega < hoy(), w = whatsapp(e.telefono, `Hola ${e.cliente}, te escribimos de TRIBALL. Ya llegó tu encargo: ${p?.nombre} ${nombreV(e)}.${e.saldo ? ` El saldo es ${plata(e.saldo)}.` : ''}`);
    return `<div class="caja"><div class="cab">${mini(p)}<div class="txt">${linea(p, e)}<span class="chico">${esc(e.cliente)} · venta ${e.venta}</span></div><span class="sello ${e.estado === 'llego' ? 'ok' : ''}">${e.estado === 'llego' ? 'Ya llegó' : 'Pedido'}</span></div>
    <p class="chico">${e.entrega ? `<span class="${tarde ? 'mal' : ''}">Para el ${dia(e.entrega)}</span> · ` : ''}${e.saldo ? `<b>Debe ${plata(e.saldo)}</b>` : 'Pago completo'}${e.nota ? ' · ' + esc(e.nota) : ''}</p>
    ${S.accion === 'entregar' && S.venta === e.id ? `${e.saldo ? `<label>¿Cómo paga el saldo de ${plata(e.saldo)}?</label>${chipsMedio(cobran(), 'entregar-con')}${mandas() ? '<p><button data-a="entregar-con" data-m="">Entregar y que siga debiendo</button></p>' : ''}` : '<p class="fila"><button data-a="cancelar">Cancelar</button><button class="principal" data-a="entregar-con" data-m="">Sí, ya se lo entregué</button></p>'}`
    : `<p class="fila">${e.estado === 'pedido' && mandas() ? `<button data-a="llego" data-id="${e.id}">Ya llegó</button>` : ''}${w && e.estado === 'llego' ? `<a class="boton" href="${esc(w)}" target="_blank" rel="noopener">Avisar por WhatsApp</a>` : ''}<button class="principal" data-a="entregar" data-id="${e.id}">Entregar</button></p>`}</div>`; }).join('')}`;
}

const RANGOS = { hoy: ['Hoy', 0], semana: ['7 días', 6], mes: ['30 días', 29], tri: ['90 días', 89] };
export const rangoVentas = () => ({ p_desde: masDias(hoy(), -RANGOS[S.rango][1]), p_hasta: hoy() });
export function vVentas() {
  const { ventas: l, mias } = G.X, v = S.venta && l.find(v => v.id === S.venta), yo = mias.find(m => m.id === G.D.yo);
  if (v) return detalle(v);
  const vivas = l.filter(v => v.anulada === null);
  return `<h1>${mandas() ? 'Ventas' : 'Mis ventas'}</h1>
  ${!mandas() && yo ? `<div class="caja"><b>Este mes: ${plata(yo.ventas)}</b>${yo.meta ? `<div class="meta"><i style="width:${Math.min(100, yo.ventas / yo.meta * 100)}%"></i></div><p class="chico">${yo.ventas >= yo.meta ? '¡Cumpliste la meta!' : `Te faltan ${plata(yo.meta - yo.ventas)} para la meta de ${plata(yo.meta)}`}</p>` : ''}${yo.comision ? `<p class="chico">Comisión hasta hoy: ${plata(yo.comision)}</p>` : ''}</div>` : ''}
  <div class="chips">${Object.entries(RANGOS).map(([k, r]) => `<button data-a="rango" data-r="${k}" aria-pressed="${S.rango === k}">${r[0]}</button>`).join('')}</div>
  <div class="totalv"><span>${vivas.length} ${vivas.length === 1 ? 'venta' : 'ventas'}</span><b>${plata(suma(vivas, v => v.total))}</b></div>
  ${l.length ? `<ul class="lista">${l.map(v => `<li><button data-a="ver-venta" data-id="${v.id}"><span class="txt"><b>${v.items.map(i => esc(uno(i.producto)?.nombre || 'Producto')).join(', ')}</b><span class="chico suave">${v.numero} · ${hace(v.cuando)} · ${esc(persona(v.vendedor))}${v.cliente ? ' · ' + esc(v.cliente) : ''}</span></span><b class="${v.anulada !== null ? 'tachado' : ''}">${plata(v.total)}</b></button></li>`).join('')}</ul>` : '<p class="suave">No hay ventas en estos días.</p>'}`;
}
function detalle(v) {
  const a = S.accion, it = v.items.find(i => i.id === S.item), quedan = i => i.cantidad - i.devueltos;
  const pagos = Object.entries(v.pagos.reduce((o, p) => (o[p.medio] = (o[p.medio] || 0) + p.valor, o), {})).filter(([, x]) => x);
  let form = '';
  if (a === 'devolver' && it) form = `<div class="caja"><h2>Devolver ${esc(uno(it.producto)?.nombre)}</h2>${quedan(it) > 1 ? campo('d-cant', `¿Cuántos? (máximo ${quedan(it)})`, 1, 'inputmode="numeric"') : ''}${campo('d-motivo', '¿Por qué?')}
    <label for="d-vuelve">¿Vuelve a la tienda para venderse?</label><select id="d-vuelve"><option value="1">Sí, está bueno</option><option value="">No, está dañado</option></select>
    <label for="d-medio">¿Cómo se le devuelve la plata?</label><select id="d-medio">${cobran().map(m => `<option>${esc(m.nombre)}</option>`).join('')}<option>Saldo a favor</option></select>
    <p class="chico suave">Para cambiarlo por otro producto, escoge “Saldo a favor” y haz la venta nueva. Si pagó con Addi o Sistecrédito y todavía no han consignado, escoge ese mismo.</p>
    <p class="fila"><button data-a="cancelar">Cancelar</button><button class="principal" data-a="confirmar-devolver">Guardar devolución</button></p></div>`;
  if (a === 'talla' && it) { const p = uno(it.producto); form = `<div class="caja"><h2>Cambiar por otra talla o color</h2>${quedan(it) > 1 ? campo('d-cant', `¿Cuántos? (máximo ${quedan(it)})`, 1, 'inputmode="numeric"') : ''}${campo('color', 'Color', it.color, 'list="colores"')}${datalist(p)}<p></p>
    <div class="chips">${p.tallas.map(t => `<button data-a="confirmar-talla" data-t="${esc(t)}">${esc(t)}</button>`).join('')}</div><p><button data-a="cancelar">Cancelar</button></p></div>`; }
  if (a === 'cliente') form = `<div class="caja">${campo('v-cliente', 'Cliente', v.cliente)}${campo('v-tel', 'WhatsApp', v.telefono, 'inputmode="tel"')}${campo('v-factura', 'Número de factura electrónica', v.factura)}<p class="fila"><button data-a="cancelar">Cancelar</button><button class="principal" data-a="confirmar-cliente">Guardar</button></p></div>`;
  if (a === 'anular') form = `<div class="caja"><h2>Anular la venta ${v.numero}</h2><p>Los productos vuelven a la tienda y los pagos salen de la caja. Queda registrado.</p>${campo('v-motivo', '¿Por qué?')}<p class="fila"><button data-a="cancelar">Cancelar</button><button class="peligro" data-a="confirmar-anular">Anular venta</button></p></div>`;
  return `<button data-a="cerrar-venta">Volver</button><h1>Venta ${v.numero}</h1>${v.anulada !== null ? `<p class="mal">Anulada: ${esc(v.anulada)}</p>` : ''}
  <p class="suave">${hace(v.cuando)} · ${esc(persona(v.vendedor))}${v.cliente ? ` · ${esc(v.cliente)} ${esc(v.telefono)}` : ''}${v.factura ? ` · Factura ${esc(v.factura)}` : ''}${v.nota ? ` · ${esc(v.nota)}` : ''}</p>
  <ul class="lista">${v.items.map(i => `<li class="item"><span class="txt">${linea(uno(i.producto), i)}<span class="chico">${i.cantidad} × ${plata(i.precio)}${i.lista && i.precio < i.lista ? ` (precio normal ${plata(i.lista)})` : ''}${i.encargo ? ` · Encargo ${({ pedido: 'pedido', llego: 'ya llegó', entregado: 'entregado', cancelado: 'cancelado' })[i.estado]}` : ''}${i.devueltos ? ` · <span class="mal">${i.devueltos} devuelto${i.devueltos > 1 ? 's' : ''}</span>` : ''}</span></span>
    ${mandas() && v.anulada === null && quedan(i) > 0 && !a ? `<span class="fila"><button data-a="item" data-q="talla" data-id="${i.id}">Cambiar talla</button><button data-a="item" data-q="devolver" data-id="${i.id}">Devolver</button></span>` : ''}</li>`).join('')}</ul>
  <div class="caja"><dl><dt>Total</dt><dd>${plata(v.total)}</dd>${pagos.map(([m, x]) => `<dt>${esc(m)}</dt><dd>${plata(x)}</dd>`).join('')}${v.cuentas.map(c => `<dt>${esc(c.tercero)} ${c.saldo ? 'debe' : '(ya pagó o se cerró)'}</dt><dd>${plata(c.saldo || c.total)}</dd>`).join('')}</dl></div>
  ${form || `<p class="fila"><button data-a="copiar-venta">Copiar recibo</button>${mandas() && v.anulada === null ? '<button data-a="item" data-q="cliente">Cliente y factura</button>' : ''}${dueno() && v.anulada === null ? '<button data-a="item" data-q="anular">Anular venta</button>' : ''}</p>`}`;
}
const copiar = async t => { try { await navigator.clipboard.writeText(t); toast('Copiado'); } catch { throw Error('Este navegador no deja copiar'); } };
const ventaActual = () => G.X.ventas.find(v => v.id === S.venta);

export const acciones = {
  'vender-este'() { const p = uno(S.producto), v = p.variantes.find(v => v.id === S.marcada); if (C().paso === 'hecho') S.carrito = carritoVacio(); C().paso = 'lista';
    if (v && v.existencia > 0) { S.vista = 'vender'; agregarVenta(p, v.color, v.talla); } else { C().producto = p.id; C().color = v?.color || ''; C().encargo = !!v?.contada; ir('vender'); } },
  modo(d) { C().encargo = !!d.e; pintar(); },
  agregar(d) { agregarVenta(uno(C().producto), d.c ?? $('#color').value.trim(), d.t, C().encargo); },
  'c-mas'(d) { const i = C().items[d.k], v = buscarV(uno(i.producto), i.color, i.talla); if (!i.encargo && v?.contada && v.existencia <= i.cantidad) throw Error(`De esa talla solo hay ${v.existencia}`); i.cantidad++; C().pagos = []; pintar(); },
  'c-menos'(d) { if (!--C().items[d.k].cantidad) C().items.splice(d.k, 1); C().pagos = []; pintar(); },
  vaciar() { S.carrito = carritoVacio(); pintar(); },
  cobrar() { if (C().items.some(i => !i.precio)) throw Error('Escribe el precio de cada producto'); C().paso = 'cobrar'; pintar(); scrollTo(0, 0); },
  paso(d) { C().paso = d.p; pintar(); },
  medio(d) {
    const c = C(), i = c.pagos.findIndex(p => p.medio === d.m);
    if (i >= 0) c.pagos.splice(i, 1);
    else if (falta() > 0) c.pagos.push({ medio: d.m, valor: falta() });
    else if (c.pagos.length === 1) c.pagos = [{ medio: d.m, valor: totalC() }];
    else c.pagos.push({ medio: d.m, valor: 0 });
    pintar();
  },
  'quitar-pago'(d) { C().pagos.splice(d.k, 1); pintar(); },
  'guardar-venta': () => {
    const c = C(), f = falta(), enc = c.items.some(i => i.encargo), t = totalC();
    if (f < 0) throw Error('Los pagos suman más que la venta');
    if (f > 0 && !enc && G.D.rol === 'vendedor') throw Error(`Falta ${plata(f)} por cobrar`);
    if ((f > 0 || enc) && !c.cliente.trim()) throw Error('Escribe el nombre del cliente');
    if (f > 0 && !c.seguro) { c.seguro = true; throw Error(`${c.cliente} queda debiendo ${plata(f)}. Si es así, toca Guardar otra vez.`); }
    return hacer(async rpc => {
      const r = await rpc('vender', { n: S.negocio, p_id: c.id, p_items: c.items, p_pagos: c.pagos.filter(p => p.valor > 0).map(p => ({ medio: p.medio, valor: p.valor, favor: p.favor })), p_vendedor: c.vendedor || null, p_cliente: c.cliente, p_telefono: c.telefono, p_factura: c.factura, p_nota: c.nota, p_entrega: c.entrega || null });
      const efe = c.pagos.find(p => G.D.medios.some(m => m.tipo === 'caja' && m.nombre === p.medio));
      S.carrito = { ...carritoVacio(), paso: 'hecho', hecho: { numero: r.numero, total: r.total, saldo: r.saldo || 0, items: c.items, telefono: c.telefono, devuelta: efe ? Math.max(0, numero(c.recibe) - efe.valor) : 0 } };
      scrollTo(0, 0);
    });
  },
  'copiar-recibo': () => copiar(recibo(C().hecho)),
  'copiar-venta': () => { const v = ventaActual(); return copiar(recibo({ ...v, saldo: suma(v.cuentas.filter(c => c.tercero === v.cliente), c => c.saldo) })); },
  'otra-venta'() { S.carrito = carritoVacio(); pintar(); },
  llego: d => hacer(rpc => rpc('avanzar_encargo', { p_item: d.id, p_estado: 'llego' }), 'Anotado. Avísale al cliente.'),
  entregar(d) { S.accion = 'entregar'; S.venta = d.id; pintar(); },
  'entregar-con': d => hacer(async rpc => { const e = G.X.find(e => e.id === S.venta); await rpc('avanzar_encargo', { p_item: e.id, p_estado: 'entregado', p_pagos: d.m ? [{ medio: d.m, valor: e.saldo }] : [] }); S.accion = S.venta = null; }, 'Encargo entregado'),
  async rango(d) { S.rango = d.r; await cargar(); pintar(); },
  'ver-venta'(d) { S.venta = d.id; S.accion = null; pintar(); scrollTo(0, 0); },
  'cerrar-venta'() { S.venta = S.accion = null; pintar(); },
  item(d) { S.accion = d.q; S.item = d.id; pintar(); },
  'confirmar-devolver': () => hacer(async rpc => { await rpc('devolver', { p_item: S.item, p_cantidad: numero($('#d-cant')?.value ?? 1), p_motivo: $('#d-motivo').value.trim() || (() => { throw Error('Escribe por qué lo devuelve'); })(), p_vuelve: !!$('#d-vuelve').value, p_medio: $('#d-medio').value }); S.accion = null; }, 'Devolución guardada'),
  'confirmar-talla': d => hacer(async rpc => { await rpc('cambiar_talla', { p_item: S.item, p_cantidad: numero($('#d-cant')?.value ?? 1), p_color: $('#color').value, p_talla: d.t }); S.accion = null; }, 'Cambio guardado'),
  'confirmar-cliente': () => hacer(async rpc => { await rpc('anotar_cliente', { p_venta: S.venta, p_cliente: $('#v-cliente').value, p_telefono: $('#v-tel').value, p_factura: $('#v-factura').value }); S.accion = null; }, 'Guardado'),
  'confirmar-anular': () => hacer(async rpc => { await rpc('anular_venta', { p_venta: S.venta, p_motivo: $('#v-motivo').value }); S.accion = null; }, 'Venta anulada'),
};
export function escribir(t) {
  const c = C();
  if (t.dataset.precio) { c.items[t.dataset.precio].precio = numero(t.value); c.pagos = []; $('#total').textContent = plata(totalC()); }
  else if (t.dataset.pago) c.pagos[t.dataset.pago].valor = numero(t.value);
  else if (t.id === 'favor') { c.pagos = c.pagos.filter(p => !p.favor); const x = G.D.favor.find(x => x.id === t.value); if (x) { c.pagos = []; c.pagos.push({ medio: ORDEN.favor, favor: x.id, valor: Math.min(x.saldo, totalC()) }); c.cliente ||= x.tercero; } return pintar(); }
  else if (['cliente', 'telefono', 'nota', 'factura', 'entrega', 'vendedor', 'recibe'].includes(t.id)) c[t.id] = t.value;
  else return;
  c.seguro = false;
  if ($('#falta')) { const f = falta(); $('#falta').textContent = textoFalta(f); $('#falta').className = f ? 'mal' : 'hay'; }
  if ($('#devuelta')) { const e = c.pagos.find(p => G.D.medios.some(m => m.tipo === 'caja' && m.nombre === p.medio)); $('#devuelta').textContent = plata(Math.max(0, numero(c.recibe) - (e?.valor || 0))); }
}
