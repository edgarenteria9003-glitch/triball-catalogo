// Buscar, ingresar, contar, revisar y etiquetas.
import { $, G, S, esc, plata, precio, plano, numero, uno, variante, buscarV, total, colores, nombreV, contado, mandas, dueno, toast, mini, linea, buscador, campo, campoPlata, hace, suma, conteoVacio } from './base.js?v=b325e079';
import { escaner, barras } from './escaner.js?v=b325e079';
import { hacer, pintar, ir } from './app.js?v=b325e079';
const MOTIVOS = ['Perdido', 'Dañado', 'Regalo', 'Uso interno', 'Error al digitar', 'Apareció'];

function tallas(p, color) {
  return `<div class="tallas">${p.tallas.map(t => {
    const v = buscarV(p, color, t), n = Math.max(0, v?.existencia || 0);
    return `<div class="talla ${n ? 'si' : ''} ${v && v.id === S.marcada ? 'esta' : ''}"><b>${esc(t)}</b><span>${n ? `Hay ${n}` : contado(p) ? 'Encargo' : 'Sin contar'}</span></div>`;
  }).join('')}</div>`;
}
function ficha(p) {
  const m = p.variantes.find(v => v.id === S.marcada), cs = colores(p), n = total(p);
  return `<button data-a="volver">Volver</button>
  <div class="caja"><div class="cab">${mini(p, 1)}<div><h1>${esc(p.nombre)}</h1><div class="precio">${precio(p.precio)}</div>${p.desde && p.desde < p.precio ? `<p class="chico">Algunos colores desde ${plata(p.desde)}</p>` : ''}
    ${m ? `<p>Escaneaste <b>${esc(nombreV(m))}</b>: <span class="${m.existencia > 0 ? 'hay' : 'mal'}">${m.existencia > 0 ? `hay ${m.existencia}` : 'no hay, va por encargo'}</span></p>` : ''}
    ${p.consignacion ? '<p class="chico suave">Mercancía en consignación</p>' : ''}</div></div>
    <p><button class="principal ancho" data-a="vender-este">Vender</button></p></div>
  ${S.codigo ? `<div class="caja"><b>¿De cuál es el código ${esc(S.codigo)}?</b><p class="chico suave">Toca la talla para unirlo.</p>${campo('color', 'Color, si tiene', S.color)}<div class="chips">${p.tallas.map(t => `<button data-a="unir" data-t="${esc(t)}">${esc(t)}</button>`).join('')}</div></div>` : ''}
  <div class="caja"><h2>${n ? n + ' en tienda' : contado(p) ? 'No hay en tienda' : 'Todavía no se ha contado'}</h2>
    ${cs.length ? cs.map(c => `${c ? `<b>${esc(c)}</b>` : ''}${tallas(p, c)}`).join('') : tallas(p, '')}
    ${contado(p) ? '<p class="chico suave">Lo que dice “Encargo” se pide como siempre.</p>' : ''}</div>
  ${dueno() ? `<div class="caja"><h2>Solo lo ves tú</h2><dl><dt>Costo${p.costo && !p.costo_confirmado ? ' (de Alegra, sin confirmar)' : ''}</dt><dd>${p.costo ? plata(p.costo) : 'Falta'}</dd>
    ${p.costo && p.precio ? `<dt>Ganancia por unidad</dt><dd>${plata(p.precio - p.costo)}</dd>` : ''}</dl>
    <div class="fila">${campoPlata('n-precio', 'Precio de venta', p.precio)}${campoPlata('n-desde', 'Precio más bajo', p.desde)}${p.consignacion ? '' : campoPlata('n-costo', 'Costo', p.costo)}</div>
    <p class="chico suave">El vendedor no puede vender por menos del precio más bajo.</p>
    ${campo('n-nombre', 'Nombre', p.nombre)}
    <p class="fila"><button data-a="ocultar">${p.activo ? 'Ocultar producto' : 'Volver a mostrar'}</button><button class="principal" data-a="precios">Guardar</button></p></div>` : ''}
  ${mandas() && p.variantes.length ? `<div class="caja"><h2>Códigos de barras</h2><ul class="plana">${p.variantes.map(v => `<li class="codigo">${barras(v.codigos.find(c => c.startsWith('20')) || v.codigos[0] || '')}<span class="txt"><b>${esc(nombreV(v))}</b><span class="chico">${esc(v.codigos.join(', '))}</span></span></li>`).join('')}</ul>
    <p><button data-a="etiquetas-producto">Hacer etiquetas para imprimir</button></p></div>` : ''}`;
}
export function vBuscar() {
  const p = S.producto && uno(S.producto);
  return p ? ficha(p) : `<h1>¿Qué buscas?</h1>${S.codigo ? `<div class="caja aviso2"><b>El código ${esc(S.codigo)} no está registrado.</b><p>Busca el producto y te pregunto la talla para unirlo.</p><button data-a="olvidar-codigo">No unirlo</button></div>` : ''}${escaner()}${buscador('O escribe el nombre')}`;
}
export const datalist = p => `<datalist id="colores">${colores(p).filter(Boolean).map(c => `<option value="${esc(c)}">`).join('')}</datalist>`;

export function vIngresar() {
  const p = S.producto && uno(S.producto), e = S.entrada, n = suma(e.items, i => i.cantidad);
  if (S.accion === 'nuevo') return `<h1>Producto nuevo</h1><div class="caja">${campo('p-nombre', 'Nombre')}${campo('p-marca', 'Marca, si tiene')}
    <label for="p-cat">Tipo</label><select id="p-cat">${[...new Set(G.D.productos.map(p => p.cat))].map(c => `<option>${esc(c)}</option>`).join('')}</select>
    <label for="p-tallas">Tallas</label><select id="p-tallas">${[...new Map(G.D.productos.map(p => [p.tallas.join(', '), p.tallas])).keys()].map(t => `<option>${esc(t)}</option>`).join('')}</select>
    <p class="chico suave">${dueno() ? 'Después le pones el precio y el costo en su ficha.' : 'Edgar le pone el precio.'}</p>
    <p class="fila"><button data-a="cancelar">Cancelar</button><button class="principal" data-a="crear-producto">Crear</button></p></div>`;
  return `<h1>Ingresar mercancía</h1><p class="suave">Los encargos de clientes no van aquí: márcalos en Encargos.</p>
  ${campo('proveedor', 'Proveedor', e.proveedor, 'placeholder="¿Quién trajo la mercancía?"')}
  ${e.items.length ? `<h2>Lo que llegó: ${n} ${n === 1 ? 'unidad' : 'unidades'}</h2><ul class="lista">${e.items.map((i, k) => `<li class="item"><span class="txt">${linea(uno(i.producto), i)}</span><span class="paso"><button data-a="menos" data-k="${k}" aria-label="Quitar uno">−</button><b>${i.cantidad}</b><button data-a="mas" data-k="${k}" aria-label="Agregar uno">+</button></span></li>`).join('')}</ul>
    <p><button class="principal ancho" data-a="guardar-entrada">Guardar ingreso</button></p>` : ''}
  <h2>Agregar producto</h2>${p ? `<div class="caja"><div class="cab">${mini(p)}<b>${esc(p.nombre)}</b></div>${campo('color', 'Color', S.color, 'list="colores" placeholder="Déjalo vacío si no tiene"')}${datalist(p)}
    <label>Talla</label><div class="chips">${p.tallas.map(t => `<button data-a="talla-entrada" data-t="${esc(t)}">${esc(t)}</button>`).join('')}</div><p><button data-a="volver">Cancelar</button></p></div>`
    : `${escaner()}${buscador('O búscalo')}<p><button class="ancho" data-a="producto-nuevo">Crear un producto que no aparece</button></p>`}`;
}
export function agregarEntrada(producto, color, talla) {
  const i = S.entrada.items.find(i => i.producto === producto && plano(i.color) === plano(color) && i.talla === talla);
  if (i) i.cantidad++; else S.entrada.items.push({ producto, color, talla, cantidad: 1 });
  S.producto = null; S.color = ''; S.busca = ''; pintar(); toast('Agregado');
}
export function vContar() {
  const c = S.conteo, p = c.producto && uno(c.producto);
  if (!p) return `<h1>Contar la tienda</h1><p class="suave">Escoge un producto y escribe cuántos hay de cada talla.</p>${escaner()}${buscador('O búscalo')}`;
  const filas = Object.keys(c.valores).filter(t => c.valores[t] !== '').map(t => { const v = buscarV(p, c.color, t); return { t, n: +c.valores[t], s: v?.existencia || 0, primera: !v?.contada }; });
  const cab = `<div class="caja"><div class="cab">${mini(p)}<b>${esc(p.nombre)}</b></div>`;
  if (c.revisar) return `<h1>Revisa el conteo</h1>${cab}${c.color ? `<p>Color: <b>${esc(c.color)}</b></p>` : ''}
    ${filas.map(f => { const d = f.n - f.s; return `<div class="raya"><b>${esc(f.t)}</b>: contaste ${f.n}. ${f.primera ? 'Es el primer conteo.' : d === 0 ? '<span class="hay">Cuadra.</span>' : `<span class="mal">${d < 0 ? `Faltan ${-d}` : `Sobran ${d}`}</span>, el sistema dice ${f.s}.`}
      ${!f.primera && d ? `<label for="m-${esc(f.t)}">¿Por qué?</label><select id="m-${esc(f.t)}" data-motivo="${esc(f.t)}"><option value="">Escoge un motivo</option>${MOTIVOS.map(m => `<option ${c.motivos[f.t] === m ? 'selected' : ''}>${m}</option>`).join('')}</select>` : ''}</div>`; }).join('')}
    <div class="fila"><button data-a="corregir-conteo">Corregir</button><button class="principal" data-a="guardar-conteo">${dueno() ? 'Guardar' : 'Enviar a aprobar'}</button></div></div>`;
  return `<h1>Contar</h1>${cab}${campo('color', 'Color', c.color, 'list="colores" placeholder="Déjalo vacío si no tiene"')}${datalist(p)}
    <p class="chico suave">Cuenta un color a la vez. Deja vacía la talla que no contaste. Escribe 0 si no hay.</p>
    <div class="contar">${p.tallas.map(t => `<label>${esc(t)}<input inputmode="numeric" data-cuenta="${esc(t)}" value="${esc(c.valores[t] ?? '')}"></label>`).join('')}</div>
    <p class="fila"><button data-a="volver">Cancelar</button><button class="principal" data-a="revisar-conteo">Continuar</button></p></div>`;
}
export function vRevisar() {
  const { ajustes: as, movimientos: ms } = G.X, ini = as.filter(a => a.motivo === 'Conteo inicial').length;
  const l = id => { const { v, p } = variante(id); return linea(p, v); }, QUE = { entrada: 'Ingreso', venta: 'Salió', devolucion: 'Volvió', ajuste: 'Ajuste' };
  return `<h1>${as.length ? `${as.length} ${as.length === 1 ? 'conteo' : 'conteos'} por aprobar` : 'No hay nada por aprobar'}</h1>
  ${ini > 1 ? `<button class="principal ancho" data-a="aprobar-iniciales">Aprobar los ${ini} primeros conteos</button>` : ''}
  ${as.map(a => { const d = a.contado - a.sistema; return `<div class="caja">${l(a.variante)}<p>El sistema dice ${a.sistema}, contaron ${a.contado}. ${d ? `<span class="${d < 0 ? 'mal' : 'hay'}">${d < 0 ? `Faltan ${-d}` : `Sobran ${d}`}</span>` : 'Cuadra'}</p>
    <p class="chico">Motivo: <b>${esc(a.motivo)}</b> · ${esc(a.persona)} · ${hace(a.cuando)}</p>
    <div class="fila"><button data-a="rechazar" data-id="${a.id}">Rechazar</button><button class="principal" data-a="aprobar" data-id="${a.id}">Aprobar</button></div></div>`; }).join('')}
  <h2>Últimos movimientos</h2><ul class="lista">${ms.map(m => `<li class="item"><span class="txt">${l(m.variante)}<span class="chico">${QUE[m.tipo]}${m.motivo ? ': ' + esc(m.motivo) : ''} · ${esc(m.persona || 'Carga inicial')} · ${hace(m.cuando)}</span></span><b class="${m.cantidad > 0 ? 'hay' : 'mal'}">${m.cantidad > 0 ? '+' : ''}${m.cantidad}</b></li>`).join('')}</ul>`;
}
export function vEtiquetas() {
  const l = S.etiquetas.map(e => ({ ...e, ...variante(e.variante) })).filter(e => e.v);
  return `<div class="noimprime"><h1>Etiquetas</h1><p class="suave">Escribe cuántas quieres de cada una. Se imprimen en hojas carta, tres por fila.</p>
    <ul class="lista">${l.map((e, k) => `<li class="item"><span class="txt">${linea(e.p, e.v)}</span><input class="corto" inputmode="numeric" aria-label="Cantidad" data-etiqueta="${k}" value="${e.cantidad}"></li>`).join('')}</ul>
    <p class="fila"><button data-a="ir" data-v="buscar">Volver</button><button class="principal" data-a="imprimir">Imprimir</button></p>${G.M.prueba ? '<p class="chico suave">En la prueba no se puede imprimir. En la página real sí.</p>' : ''}</div>
    <div class="hoja">${l.flatMap(e => Array(Math.min(200, e.cantidad)).fill(`<div class="etiqueta"><b>${esc(e.p.nombre)}</b><span>${esc(nombreV(e.v))}</span>${barras(e.v.codigos.find(c => c.startsWith('20')) || e.v.codigos[0])}<strong>${precio(e.p.precio)}</strong></div>`)).join('')}</div>`;
}

export const acciones = {
  'olvidar-codigo'() { S.codigo = null; pintar(); },
  unir: d => hacer(async rpc => { await rpc('unir_codigo', { v: await rpc('crear_variante', { p: S.producto, p_color: $('#color').value, p_talla: d.t }), c: S.codigo }); S.codigo = null; }, 'Código unido'),
  precios: () => hacer(async rpc => {
    const p = uno(S.producto), n = numero($('#n-precio').value), ds = numero($('#n-desde').value) || n, c = numero($('#n-costo')?.value), nom = $('#n-nombre').value.trim();
    if (!n) throw Error('Escribe el precio');
    if (n !== p.precio || ds !== (p.desde || p.precio)) await rpc('cambiar_precio', { p: p.id, nuevo: n, p_desde: Math.min(ds, n) });
    if (c && (c !== p.costo || !p.costo_confirmado)) await rpc('poner_costo', { p: p.id, nuevo: c });
    if (nom && nom !== p.nombre) await rpc('guardar_producto', { p: p.id, p_nombre: nom, p_activo: p.activo });
  }, 'Guardado. Para que cambie en el catálogo, ve a Más y Precios del catálogo.'),
  ocultar: () => hacer(rpc => { const p = uno(S.producto); return rpc('guardar_producto', { p: p.id, p_nombre: p.nombre, p_activo: !p.activo }); }, 'Guardado'),
  'talla-entrada'(d) { agregarEntrada(S.producto, $('#color').value.trim(), d.t); },
  mas(d) { S.entrada.items[d.k].cantidad++; pintar(); },
  menos(d) { if (!--S.entrada.items[d.k].cantidad) S.entrada.items.splice(d.k, 1); pintar(); },
  'producto-nuevo'() { S.accion = 'nuevo'; pintar(); scrollTo(0, 0); },
  'crear-producto': () => hacer(async rpc => {
    const id = await rpc('crear_producto', { n: S.negocio, p_nombre: $('#p-nombre').value.trim() || (() => { throw Error('Escribe el nombre'); })(), p_marca: $('#p-marca').value.trim() || null, p_categoria: $('#p-cat').value, p_tallas: $('#p-tallas').value.split(', ') });
    S.accion = null; S.producto = id;
  }, 'Producto creado'),
  'guardar-entrada': () => hacer(async rpc => {
    const e = S.entrada; if (!e.proveedor.trim()) throw Error('Escribe el proveedor');
    const items = []; for (const i of e.items) items.push({ variante: await rpc('crear_variante', { p: i.producto, p_color: i.color, p_talla: i.talla }), cantidad: i.cantidad });
    await rpc('ingresar_mercancia', { n: S.negocio, p_proveedor: e.proveedor, p_nota: null, items });
    S.etiquetas = items; S.entrada = { proveedor: '', items: [] }; S.vista = 'etiquetas';
  }, 'Ingreso guardado. Ya aparece en la tienda.'),
  'revisar-conteo'() { if (!Object.values(S.conteo.valores).some(x => x !== '')) throw Error('Escribe la cantidad de al menos una talla'); S.conteo.revisar = true; pintar(); scrollTo(0, 0); },
  'corregir-conteo'() { S.conteo.revisar = false; pintar(); },
  'guardar-conteo': () => hacer(async rpc => {
    const c = S.conteo, p = uno(c.producto), ts = Object.keys(c.valores).filter(t => c.valores[t] !== '');
    const falta = ts.find(t => { const v = buscarV(p, c.color, t); return v?.contada && v.existencia !== +c.valores[t] && !c.motivos[t]; });
    if (falta) throw Error(`Escoge el motivo de la talla ${falta}`);
    const malas = [];
    for (const t of ts) try { await rpc('proponer_conteo', { v: await rpc('crear_variante', { p: p.id, p_color: c.color, p_talla: t }), p_contado: +c.valores[t], p_motivo: c.motivos[t] || null, p_nota: null }); delete c.valores[t]; } catch (e) { malas.push(`${t}: ${e.message}`); }
    if (malas.length) throw Error(malas.join('. '));
    S.conteo = conteoVacio();
  }, dueno() ? 'Conteo guardado' : 'Enviado. Edgar lo debe aprobar.'),
  aprobar: d => hacer(rpc => rpc('resolver_ajuste', { a: d.id, aprobar: true }), 'Aprobado'),
  rechazar: d => hacer(rpc => rpc('resolver_ajuste', { a: d.id, aprobar: false }), 'Rechazado. El inventario queda igual.'),
  'aprobar-iniciales': () => hacer(async rpc => { for (const a of G.X.ajustes.filter(a => a.motivo === 'Conteo inicial')) await rpc('resolver_ajuste', { a: a.id, aprobar: true }); }, 'Aprobados'),
  'etiquetas-producto'() { S.etiquetas = uno(S.producto).variantes.map(v => ({ variante: v.id, cantidad: Math.max(1, v.existencia) })); ir('etiquetas'); },
  imprimir() { print(); },
};
