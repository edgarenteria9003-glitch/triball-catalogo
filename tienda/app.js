// Arranque, entrada con clave, menú y permisos de pantalla.
import { CONFIG } from './config.js?v=d3f606df';
import { $, G, S, esc, toast, uno, campo, miles, recordar, recuperar, olvidar, resultados, mandas, colores, cargarFotos, ampliar, subirFoto, compraVacia, carritoVacio, conteoVacio, finMes, hoy } from './base.js?v=d3f606df';
import * as escaner from './escaner.js?v=d3f606df';
import * as inv from './inventario.js?v=d3f606df';
import * as ven from './ventas.js?v=d3f606df';
import * as pla from './plata.js?v=d3f606df';

const TODOS = ['vendedor', 'administrador', 'dueno'], ADM = ['administrador', 'dueno'], DUE = ['dueno'];
const n = () => ({ n: S.negocio });
const VISTAS = {
  vender: ['Vender', TODOS, ven.vVender], buscar: ['Buscar', TODOS, inv.vBuscar], encargos: ['Encargos', TODOS, ven.vEncargos, rpc => rpc('encargos', n())],
  ventas: ['Ventas', TODOS, ven.vVentas, async rpc => { const [ventas, mias] = await Promise.all([rpc('lista_ventas', { ...n(), ...ven.rangoVentas() }), rpc('comisiones', { ...n(), p_mes: hoy() })]); return { ventas, mias }; }],
  compras: ['Compras', DUE, inv.vCompras, rpc => rpc('compras', n())], ingresar: ['Ingresar mercancía', ADM, inv.vIngresar, rpc => rpc('compras', n())], contar: ['Contar la tienda', ADM, inv.vContar], caja: ['Caja', ADM, pla.vCaja, rpc => rpc('caja', n())],
  bancos: ['Bancos y efectivo', DUE, pla.vBancos, async rpc => { const [b, m] = await Promise.all([rpc('bancos', n()), S.cuenta ? rpc('libro_cuenta', { ...n(), p_cuenta: S.cuenta, p_desde: S.mes, p_hasta: finMes(S.mes) }) : null]); return { b, m }; }],
  cobrar: ['Por cobrar', ADM, pla.vCuentas, rpc => rpc('lista_cuentas', { ...n(), p_tipo: 'cobrar' })],
  revisar: ['Aprobar conteos', DUE, inv.vRevisar, rpc => rpc('por_revisar', n())], reportes: ['Resultados', DUE, pla.vReportes, async rpc => { const [r, com] = await Promise.all([rpc('reporte', { ...n(), p_desde: S.mes, p_hasta: finMes(S.mes) }), rpc('comisiones', { ...n(), p_mes: S.mes })]); return { r, com }; }],
  deudas: ['Deudas', DUE, pla.vCuentas, rpc => rpc('lista_cuentas', { ...n(), p_tipo: 'pagar' })], gastos: ['Gastos', DUE, pla.vGastos, rpc => rpc('lista_gastos', { ...n(), p_mes: S.mes })],
  precios: ['Precios del catálogo', DUE, pla.vPrecios], equipo: ['Equipo y ajustes', TODOS, pla.vEquipo, async rpc => ({ com: dueno() ? await rpc('comisiones', { ...n(), p_mes: hoy() }) : [], factores: dueno() ? await G.M.factores() : [] })],
  etiquetas: ['Etiquetas', ADM, inv.vEtiquetas], mas: ['Más', TODOS, vMas],
};
const dueno = () => G.D.rol === 'dueno';
const puede = v => VISTAS[v]?.[1].includes(G.D.rol);
const abajo = () => mandas() ? ['vender', 'buscar', 'encargos', 'ventas', 'mas'] : G.M.prueba ? ['vender', 'buscar', 'encargos', 'ventas'] : ['vender', 'buscar', 'encargos', 'ventas', 'mas'];
function vMas() {
  const grupo = (t, l) => { const m = l.filter(puede); return m.length ? `<h2>${t}</h2><div class="menu">${m.map(v => `<button data-a="ir" data-v="${v}">${v === 'equipo' && !dueno() ? 'Mi cuenta' : VISTAS[v][0]}${v === 'ingresar' && G.A.compras ? `<i>${G.A.compras}</i>` : ''}${v === 'caja' ? `<small>${G.A.caja ? 'Abierta' : 'Cerrada'}</small>` : ''}${v === 'revisar' && G.D.por_aprobar ? `<i>${G.D.por_aprobar}</i>` : ''}</button>`).join('')}</div>` : ''; };
  return `<h1>${esc(G.D.negocio.nombre)}</h1>${grupo('Mercancía', ['compras', 'ingresar', 'contar', 'revisar', 'precios'])}${grupo('Plata', ['bancos', 'caja', 'cobrar', 'deudas', 'gastos', 'reportes'])}${grupo('Personas', ['equipo'])}
  ${G.negocios?.length > 1 ? `<h2>Cambiar de negocio</h2><div class="menu">${G.negocios.map(x => `<button data-a="negocio" data-id="${x.id}">${esc(x.nombre)}</button>`).join('')}</div>` : ''}`;
}

export function pintar() {
  escaner.pararCamara();
  if (!puede(S.vista)) S.vista = 'vender';
  const v = VISTAS[S.vista];
  $('main').innerHTML = v[3] && G.de !== S.vista ? '<p class="suave">Cargando…</p>' : v[2]();
  cargarFotos();
  pintarMenu();
  recordar();
}
function pintarMenu() {
  const l = abajo(), cola = G.A.cobra ? G.A.ordenes.length : 0, en = l.includes(S.vista) ? S.vista : 'mas', enCarro = S.carrito.items.reduce((a, i) => a + i.cantidad, 0);
  $('nav').hidden = false;
  $('nav>div').innerHTML = l.map(k => `<button data-a="ir" data-v="${k}" ${k === en ? 'aria-current="page"' : ''}>${VISTAS[k][0]}${k === 'mas' && (dueno() ? G.D.por_aprobar : G.A.compras) ? `<i>${dueno() ? G.D.por_aprobar : G.A.compras}</i>` : ''}${k === 'vender' && (enCarro || cola) ? `<i>${enCarro || cola}</i>` : ''}${k === 'encargos' && G.A.avisar ? `<i>${G.A.avisar}</i>` : ''}</button>`).join('');
}
const rpc = (f, a) => G.M.rpc(f, a);
// Trae los datos propios de la pantalla. Si la persona ya se fue a otra, no los pinta.
export async function cargar() {
  const de = S.vista, f = VISTAS[de]?.[3];
  if (!f || !puede(de)) return;
  const x = await f(rpc);
  if (S.vista === de) { G.X = x; G.de = de; }
}
const refrescar = async () => { [G.D, G.A] = await Promise.all([rpc('estado', n()), rpc('avisos', n())]); await cargar(); };
let ocupado = false;
// Toda acción que guarda pasa por aquí: bloquea el doble toque, vuelve a leer y pinta.
export async function hacer(f, bien) {
  if (ocupado) return;
  ocupado = true; document.body.classList.add('ocupado');
  try { await f(rpc); await refrescar(); pintar(); if (bien) toast(bien); }
  finally { ocupado = false; document.body.classList.remove('ocupado'); }
}
export async function ir(v, guarda) {
  if (!guarda) S.producto = S.marcada = null;
  Object.assign(S, { vista: v, busca: '', accion: null, venta: null, marcadas: [], cuenta: null, cat: '', ver: 30 }); G.de = null;
  pintar(); scrollTo(0, 0);
  const escribiendo = () => /^(INPUT|SELECT)$/.test(document.activeElement?.tagName);
  try { await refrescar(); if (S.vista === v && (VISTAS[v][3] || !escribiendo())) pintar(); } catch (e) { toast(e.message, true); if (VISTAS[v][3] && S.vista === v) $('main').innerHTML = `<p>${esc(e.message)}</p><p><button data-a="ir" data-v="${v}">Intentar otra vez</button></p>`; }
}

// Cada 15 segundos mira si llegó algo nuevo a la caja o algún encargo por avisar.
let porPintar = false;
setInterval(async () => {
  const libre = () => !document.hidden && G.D && G.A && !G.M.prueba && !ocupado && !$('main form');
  if (!libre()) return;
  try {
    const antes = G.A, a = await rpc('avisos', n()); if (!libre() || G.A !== antes) return;
    const nuevas = a.ordenes.filter(o => !antes.ordenes.some(x => x.id === o.id)), cambio = nuevas.length || a.ordenes.length !== antes.ordenes.length; G.A = a; pintarMenu();
    if (a.cobra && nuevas.length) { toast(`Venta para cobrar: ${nuevas.at(-1).total.toLocaleString('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 })}`); navigator.vibrate?.(200); }
    else if (a.avisar > antes.avisar) toast(G.D.rol === 'vendedor' ? 'Llegó un encargo tuyo. Avísale al cliente.' : 'Hay un encargo por avisar');
    if (cambio) porPintar = true;
    if (porPintar && S.vista === 'vender' && !S.carrito.items.length && !S.carrito.producto && S.carrito.paso !== 'hecho' && !S.busca && !S.accion && !$('main video:not([hidden])') && !/^(INPUT|SELECT)$/.test(document.activeElement?.tagName)) { porPintar = false; pintar(); }
  } catch { /* sin conexión: prueba en la próxima */ }
}, 15000);

function alEscanear(c) {
  c = c.trim(); S.busca = '';
  let v, p; for (p of G.D.productos) if (v = p.variantes.find(v => v.codigos.includes(c))) break;
  if (!v) {
    if (mandas()) { S.codigo = c; S.producto = null; S.vista = 'buscar'; pintar(); scrollTo(0, 0); }
    return toast(`El código ${c} no está registrado`, true);
  }
  if (S.vista === 'ingresar' || (S.vista === 'compras' && S.accion === 'compra')) return inv.agregarEntrada(p.id, v.color, v.talla);
  if (S.vista === 'contar') { S.conteo = { ...conteoVacio(), producto: p.id, color: v.color }; return pintar(); }
  if (S.vista === 'vender' && S.carrito.paso !== 'cobrar') { if (S.carrito.paso === 'hecho') S.carrito = carritoVacio(); return ven.agregarVenta(p, v.color, v.talla); }
  S.vista = 'buscar'; S.producto = p.id; S.marcada = v.id; pintar(); scrollTo(0, 0);
}
escaner.conectar(c => { if (!G.D) return; try { alEscanear(c); } catch (e) { toast(e.message, true); } });

const ACCIONES = {
  ...inv.acciones, ...ven.acciones, ...pla.acciones, camara: escaner.camara,
  ir: d => ir(d.v), ampliar: d => ampliar(d.f),
  cat(d) { S.cat = d.c; S.ver = 30; $('#resultados').innerHTML = resultados(); $('.desliza [aria-pressed=true]')?.scrollIntoView({ inline: 'center', block: 'nearest' }); },
  'ver-mas'() { S.ver += 60; $('#resultados').innerHTML = resultados(); },
  elegir(d) {
    const p = uno(d.id), cs = colores(p).filter(Boolean);
    if (S.vista === 'contar') S.conteo = { ...conteoVacio(), producto: p.id, color: cs.length === 1 ? cs[0] : '' };
    else if (S.vista === 'vender') Object.assign(S.carrito, { producto: p.id, color: '', encargo: false, foto: null });
    else { S.producto = p.id; S.marcada = null; S.color = cs.length === 1 ? cs[0] : ''; }
    S.busca = ''; pintar(); scrollTo(0, 0);
  },
  abrir(d) { S.producto = d.id; S.marcada = null; ir('buscar', true); },
  volver() { S.producto = S.marcada = null; S.conteo = conteoVacio(); S.carrito.producto = null; pintar(); },
  cancelar() { S.accion = S.vista === 'compras' && S.accion === 'nuevo' ? 'compra' : null; if (S.vista === 'encargos') S.venta = null; S.gasto = null; pintar(); },
  negocio(d) { S.negocio = d.id; S.carrito = carritoVacio(); S.compra = compraVacia(); S.entrada = { proveedor: '', items: [] }; return ir('vender'); },
  async reiniciar() { await G.M.reiniciar(); limpiar(); await refrescar(); pintar(); toast('Listo, la prueba empezó de nuevo'); },
  async salir() { await G.M.salir(); olvidar(); location.reload(); },
  async entrar() { await G.M.entrar($('#correo').value.trim(), $('#clave').value); await abrir(); },
  async registrar() { await G.M.registrar($('#correo').value.trim(), $('#clave').value, $('#codigo').value.trim()); await abrir(); },
  async segundo() { await G.M.verificar2(null, $('#codigo2').value.trim()); await abrir(); },
  async 'usar-codigo'() { await rpc('usar_invitacion', { p_codigo: $('#codigo').value }); await abrir(); },
  modoentrada(d) { entrada(d.m); },
};
const limpiar = () => { Object.assign(S, { vista: 'vender', producto: null, marcada: null, venta: null, accion: null, codigo: null, marcadas: [], carrito: carritoVacio(), conteo: conteoVacio(), entrada: { proveedor: '', items: [] }, compra: compraVacia(), recibe: [] }); G.de = null; };

function entrada(modo) {
  $('nav').hidden = true;
  const correo = campo('correo', 'Correo', '', 'type="email" autocomplete="username"');
  $('main').innerHTML = `<form class="entrada">` + ({
    entrar: () => `<h1>Entra a la tienda</h1>${correo}${campo('clave', 'Contraseña', '', 'type="password" autocomplete="current-password"')}<p><button class="principal ancho grande" data-a="entrar">Entrar</button></p><p><button class="enlace" data-a="modoentrada" data-m="codigo">Tengo un código y es mi primera vez</button></p>`,
    codigo: () => `<h1>Crea tu clave</h1>${campo('codigo', 'Código que te dieron', '', 'autocapitalize="characters"')}${correo}${campo('clave', 'Contraseña nueva', '', 'type="password" autocomplete="new-password" placeholder="Mínimo 10 letras o números"')}<p><button class="principal ancho grande" data-a="registrar">Crear y entrar</button></p><p><button class="enlace" data-a="modoentrada" data-m="entrar">Ya tengo clave</button></p>`,
    dos: () => `<h1>Código de seguridad</h1><p>Abre Google Authenticator y escribe el número de 6 cifras.</p>${campo('codigo2', 'Código', '', 'inputmode="numeric" autocomplete="one-time-code"')}<p><button class="principal ancho grande" data-a="segundo">Entrar</button></p><p><button class="enlace" data-a="salir">Entrar con otra cuenta</button></p>`,
    sin: () => `<h1>Tu cuenta no tiene acceso</h1><p>Pídele un código a Edgar.</p>${campo('codigo', 'Código')}<p><button class="principal ancho grande" data-a="usar-codigo">Usar código</button></p><p><button class="enlace" data-a="salir">Salir</button></p>`,
  })[modo]() + '</form>';
}
async function abrir() {
  if (!await G.M.sesion()) return entrada('entrar');
  if (await G.M.falta2()) return entrada('dos');
  G.negocios = await rpc('mis_negocios');
  if (!G.negocios.length) return entrada('sin');
  if (!G.negocios.some(x => x.id === S.negocio)) { limpiar(); S.negocio = G.negocios[0].id; }
  await refrescar();
  // Lo que quedó a medias se conserva, menos lo que ya no existe.
  S.carrito.items = S.carrito.items.filter(i => uno(i.producto)); S.entrada.items = S.entrada.items.filter(i => uno(i.producto)); S.compra.items = S.compra.items.filter(i => uno(i.producto));
  if (!uno(S.producto)) S.producto = null; if (!uno(S.conteo.producto)) S.conteo = conteoVacio(); if (!uno(S.carrito.producto)) S.carrito.producto = null;
  pintar();
}

document.addEventListener('submit', e => { e.preventDefault(); });
document.addEventListener('click', async e => {
  const b = e.target.closest('[data-a]'); if (!b) return;
  $('#toast').hidden = true;
  if (b.tagName === 'BUTTON' && b.closest('form')) { e.preventDefault(); b.disabled = true; }
  try { await ACCIONES[b.dataset.a](b.dataset); } catch (x) { toast(x.message, true); } finally { if (b.isConnected && b.closest('form')) b.disabled = false; }
});
document.addEventListener('input', e => {
  const t = e.target;
  if ('plata' in t.dataset) { const fin = t.value.length - t.selectionStart; t.value = miles(t.value); const p = Math.max(0, t.value.length - fin); t.setSelectionRange(p, p); }
  if (t.id === 'busca') { S.busca = t.value; $('#resultados').innerHTML = resultados(); }
  else if (S.vista === 'compras') inv.escribir(t);
  else if (t.id === 'proveedor') S.entrada.proveedor = t.value;
  else if (t.id === 'color') { if (S.vista === 'contar') S.conteo.color = t.value; else if (S.vista === 'vender') S.carrito.color = t.value; else S.color = t.value; }
  else if (t.dataset.cuenta) { t.value = t.value.replace(/\D/g, '').slice(0, 4); S.conteo.valores[t.dataset.cuenta] = t.value; }
  else if (S.vista === 'vender' && t.tagName === 'INPUT') ven.escribir(t);
  else if (!t.dataset.marca) pla.escribir(t);
  if (G.D) recordar();
});
document.addEventListener('change', async e => {
  const t = e.target;
  if (t.id === 'foto' && t.files[0]) escaner.leerFoto(t.files[0]);
  else if ('subir' in t.dataset && t.files[0]) {
    const item = t.dataset.subir;
    try { await hacer(async rpc => { const f = await subirFoto(t.files[0]); if (item) await rpc('poner_foto', { p_item: item, p_foto: f }); else S.carrito.foto = f; }, 'Foto guardada'); } catch (x) { toast(x.message, true); }
  }
  else if (t.id === 'rol') { G.M.como(t.value); limpiar(); try { await abrir(); scrollTo(0, 0); } catch (x) { toast(x.message, true); } }
  else if (S.vista === 'compras' && t.tagName === 'SELECT') { inv.escribir(t); if (t.id === 'c-medio') pintar(); recordar(); }
  else if (t.dataset.motivo) { S.conteo.motivos[t.dataset.motivo] = t.value; recordar(); }
  else if (t.dataset.etiqueta) { S.etiquetas[t.dataset.etiqueta].cantidad = +t.value.replace(/\D/g, '') || 0; pintar(); }
  else if (t.dataset.marca) pla.escribir(t);
  else if (S.vista === 'vender' && t.tagName === 'SELECT') ven.escribir(t);
});
// Al volver a la página se leen otra vez los datos: otra persona pudo vender.
document.addEventListener('visibilitychange', async () => { if (document.hidden || !G.D || ocupado || $('main form')) return; try { await refrescar(); if (!/^(INPUT|SELECT)$/.test(document.activeElement?.tagName) && !S.accion) pintar(); } catch { /* sin conexión: sigue con lo que había */ } });

recuperar();
try {
  const avisar = t => $('main').innerHTML = `<p class="cargando">${esc(t)}</p>`;
  const [motor, fotos] = await Promise.all([import(CONFIG.modo === 'real' ? './motor-supabase.js?v=d3f606df' : './motor-prueba.js').then(m => m.crearMotor(CONFIG, avisar)), fetch('fotos.json?v=d3f606df').then(r => r.json())]);
  G.M = motor; G.fotos = fotos;
  document.body.classList.toggle('prueba', G.M.prueba);
  if (G.M.prueba) $('#rol').value = G.M.rol;
  await abrir();
} catch (e) { console.error(e); $('main').innerHTML = `<h1>No se pudo abrir</h1><p>${CONFIG.modo === 'real' ? esc(e.message) : 'Este navegador no pudo abrir la prueba. Intenta con Chrome o Safari actualizado.'}</p><p><button onclick="location.reload()">Intentar otra vez</button></p>`; }
