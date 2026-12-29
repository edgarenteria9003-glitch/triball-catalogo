// Lo que comparten todas las pantallas.
import { CONFIG } from './config.js?v=c80d47b4';
export const $ = s => document.querySelector(s);
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
export const plata = n => (n < 0 ? '−' : '') + '$' + Math.abs(n || 0).toLocaleString('es-CO');
export const precio = n => n ? plata(n) : 'Sin precio';
export const plano = s => String(s ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
export const numero = s => +String(s ?? '').replace(/\D/g, '');
export const miles = s => { const n = numero(s); return n ? n.toLocaleString('es-CO') : String(s).trim() === '' ? '' : '0'; };
export const suma = (l, f) => l.reduce((a, x) => a + f(x), 0);
export const fechaDe = d => new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Bogota' }).format(d);
export const hoy = () => fechaDe(new Date());
export const masDias = (f, n) => fechaDe(new Date(new Date(f + 'T12:00:00-05:00').getTime() + n * 864e5));
export const dia = f => new Date(f + 'T12:00:00-05:00').toLocaleDateString('es-CO', { day: 'numeric', month: 'short', timeZone: 'America/Bogota' });
export const hace = t => new Date(t).toLocaleString('es-CO', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit', timeZone: 'America/Bogota' });
export const mesDe = f => new Date(f + 'T12:00:00-05:00').toLocaleDateString('es-CO', { month: 'long', year: 'numeric', timeZone: 'America/Bogota' });
export const otroMes = (f, n) => { const [a, m] = f.split('-').map(Number), k = a * 12 + m - 1 + n; return `${Math.floor(k / 12)}-${String(k % 12 + 1).padStart(2, '0')}-01`; };
export const finMes = f => masDias(otroMes(f, 1), -1);

export const G = { M: null, D: null, A: null, X: {}, fotos: null };       // motor, tienda, avisos, datos de la pantalla, fotos
export const carritoVacio = () => ({ id: crypto.randomUUID(), paso: 'lista', items: [], producto: null, encargo: false, color: '', cliente: '', telefono: '', vendedor: '', factura: '', nota: '', entrega: '', pagos: [], recibe: '', orden: null, hecho: null, foto: null });
export const compraVacia = () => ({ id: crypto.randomUUID(), proveedor: '', items: [], medio: '', doc: '', vence: '' });
export const conteoVacio = () => ({ producto: null, color: '', valores: {}, motivos: {}, revisar: false });
export const S = { vista: 'vender', producto: null, marcada: null, busca: '', color: '', codigo: null, entrada: { proveedor: '', items: [] }, conteo: conteoVacio(), carrito: carritoVacio(),
  venta: null, accion: null, rango: 'hoy', mes: hoy().slice(0, 8) + '01', marcadas: [], etiquetas: [], negocio: null, cat: '', ver: 30, informe: 'resumen', orden: 'ventas', compra: compraVacia(), recibe: [] };
const LLAVE = 'triball-pantalla-2';
export const recordar = () => { try { localStorage.setItem(LLAVE, JSON.stringify(S)); } catch { /* sin guardar */ } };
export const recuperar = () => { try { Object.assign(S, JSON.parse(localStorage.getItem(LLAVE))); S.venta = S.accion = null; S.mes = hoy().slice(0, 8) + '01'; } catch { /* arranca limpio */ } };
export const olvidar = () => { try { localStorage.removeItem(LLAVE); } catch { /* nada */ } };

export const uno = id => G.D.productos.find(p => p.id === id);
export const variante = id => { for (const p of G.D.productos) { const v = p.variantes.find(v => v.id === id); if (v) return { v, p }; } return { v: null, p: null }; };
export const buscarV = (p, color, talla) => p.variantes.find(v => plano(v.color.trim()) === plano(color.trim()) && v.talla === talla);
export const total = p => suma(p.variantes, v => Math.max(0, v.existencia));
export const colores = p => [...new Set(p.variantes.map(v => v.color))];
export const nombreV = v => [v.color, v.talla === 'Única' ? 'Talla única' : v.talla].filter(Boolean).join(' · ');
export const contado = p => p.variantes.some(v => v.contada);
export const mandas = () => G.D.rol !== 'vendedor';
export const dueno = () => G.D.rol === 'dueno';
export const persona = id => G.D.equipo.find(p => p.id === id)?.nombre || 'Sin nombre';
export const medios = f => G.D.medios.filter(m => m.activo && (!f || f(m)));
export const cobran = () => medios(m => m.tipo !== 'guardado');
export const opciones = (l, x) => l.map(o => `<option ${o === x ? 'selected' : ''}>${esc(o)}</option>`).join('');
export const whatsapp = (tel, texto) => { const t = numero(tel) + ''; return t.length >= 10 ? `https://wa.me/${t.length === 10 ? '57' + t : t}?text=${encodeURIComponent(texto)}` : null; };

export function toast(t, malo) {
  const e = $('#toast'); e.textContent = t; e.className = malo ? 'malo' : ''; e.hidden = false;
  clearTimeout(toast.t); toast.t = setTimeout(() => e.hidden = true, malo ? 6000 : 3000);
}
export function mini(p, g) {
  const { cols, filas, lugar } = G.fotos, i = lugar[p?.slug];
  if (i === undefined) return `<span class="mini sin ${g ? 'g' : ''}"></span>`;
  return `<span class="mini ${g ? 'g' : ''}" style="background-size:${cols * 100}% ${filas * 100}%;background-position:${i % cols / (cols - 1) * 100}% ${Math.floor(i / cols) / (filas - 1) * 100}%"></span>`;
}
export const linea = (p, v) => `<b>${esc(p?.nombre || 'Producto retirado')}</b><span class="chico suave">${v ? esc(nombreV(v)) : ''}</span>`;

export const buscador = t => `<label for="busca">${t}</label><input id="busca" type="search" autocomplete="off" enterkeyhint="search" placeholder="Nombre, marca o código" value="${esc(S.busca)}"><div id="resultados">${resultados()}</div>`;
export function resultados() {
  const q = plano(S.busca.trim()).split(/\s+/).filter(Boolean);
  const cats = [...new Set(G.D.productos.map(p => p.cat))].sort((a, b) => b.startsWith('Tenis') - a.startsWith('Tenis')), todos = G.D.productos.filter(p => q.every(w => plano(p.nombre + ' ' + p.cat).includes(w)));
  let l = todos.filter(p => !S.cat || (S.cat === 'tienda' ? total(p) > 0 : p.cat === S.cat));
  const filtro = `<div class="chips desliza">${[['', 'Todo'], ['tienda', 'Hay en tienda'], ...cats.map(c => [c, c])].map(([k, t]) => `<button data-a="cat" data-c="${esc(k)}" aria-pressed="${S.cat === k}">${esc(t)}</button>`).join('')}</div>`;
  const lugar = p => (total(p) > 0 ? 0 : 2) + (p.cat.startsWith('Tenis') ? 0 : 1);   // primero lo que hay, y los tenis arriba
  l = l.slice().sort((a, b) => lugar(a) - lugar(b));
  if (!l.length) return filtro + `<p class="suave">${q.length ? `No aparece “${esc(S.busca)}”${S.cat ? ' aquí. Toca Todo.' : '. Revisa el nombre o escanea otra vez.'}` : 'No hay productos aquí.'}</p>`;
  return `${filtro}<ul class="lista">${l.slice(0, S.ver).map(p => `<li><button data-a="elegir" data-id="${p.id}">${mini(p)}<span class="txt"><b>${esc(p.nombre)}</b><span class="suave chico">${esc(p.cat)} · ${precio(p.precio)}${p.activo ? '' : ' · Oculto'}</span></span>
    <span class="chico ${total(p) ? 'hay' : 'suave'}">${total(p) ? total(p) + ' en tienda' : 'Por encargo'}</span></button></li>`).join('')}</ul>
    ${l.length > S.ver ? `<p><button class="ancho" data-a="ver-mas">Ver más (faltan ${l.length - S.ver})</button></p>` : ''}`;
}
export const barra = (nombre, valor, max, texto = plata(valor)) => `<div class="barra"><span>${esc(nombre)}</span><b>${texto}</b><i style="width:${max > 0 ? Math.max(0, valor / max * 100) : 0}%"></i></div>`;
export const campo = (id, texto, valor = '', mas = '') => `<div><label for="${id}">${texto}</label><input id="${id}" autocomplete="off" value="${esc(valor)}" ${mas}></div>`;
export const campoPlata = (id, texto, valor = '') => campo(id, texto, valor ? miles(valor) : '', 'inputmode="numeric" data-plata placeholder="0"');
export const chipsMedio = (l, accion, x) => `<div class="chips">${l.map(m => `<button data-a="${accion}" data-m="${esc(m.nombre)}" aria-pressed="${!!x?.includes(m.nombre)}">${esc(m.nombre)}</button>`).join('')}</div>`;

// ---------- Fotos ----------
// Una foto es 'cat:slug-3' (del catálogo) o el número de una guardada en la base.
const guardadas = new Map();
export const galeria = (p, accion) => { const n = CONFIG.galeria && G.fotos.n?.[p.slug]; return n ? `<div class="galeria">${Array.from({ length: n }, (_, i) => `<button data-a="${accion}" data-f="cat:${esc(p.slug)}-${i + 1}" data-i="${i + 1}" aria-label="Color ${i + 1}"><img loading="lazy" alt="" src="${CONFIG.galeria}${esc(p.slug)}-${i + 1}.jpg"><span>#${i + 1}</span></button>`).join('')}</div>` : ''; };
export const verFoto = f => f ? `<button class="fotop" data-a="ampliar" data-f="${esc(f)}" aria-label="Ver la foto en grande"><img alt="Foto del encargo" data-foto="${esc(f)}"></button>` : '';
export async function urlFoto(f) {
  if (f.startsWith('cat:')) return CONFIG.galeria ? CONFIG.galeria + f.slice(4) + '.jpg' : '';
  if (!guardadas.has(f)) guardadas.set(f, G.M.rpc('ver_foto', { p_id: f }).catch(e => { guardadas.delete(f); throw e; }));
  return guardadas.get(f);
}
export const cargarFotos = () => document.querySelectorAll('img[data-foto]:not([src])').forEach(async i => { try { i.src = await urlFoto(i.dataset.foto); } catch { i.alt = 'No cargó la foto'; } });
export async function ampliar(f) {
  const d = document.createElement('dialog'), i = new Image(), b = document.createElement('button');
  i.alt = 'Foto en grande'; i.src = await urlFoto(f); b.textContent = 'Cerrar'; b.className = 'ancho'; d.className = 'grande'; d.append(i, b); d.addEventListener('click', () => d.remove()); d.addEventListener('close', () => d.remove());
  document.body.append(d); d.showModal();
}
// Achica la foto del celular (varios megas) a unos 100 KB antes de guardarla.
export async function subirFoto(archivo) {
  let b; try { b = await createImageBitmap(archivo); } catch { throw Error('No pude abrir esa foto. Intenta con otra.'); }
  const k = Math.min(1, 1000 / Math.max(b.width, b.height)), c = document.createElement('canvas'); c.width = Math.round(b.width * k); c.height = Math.round(b.height * k);
  const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(b, 0, 0, c.width, c.height);
  const datos = c.toDataURL('image/jpeg', .72), id = await G.M.rpc('subir_foto', { n: S.negocio, p_datos: datos });
  guardadas.set(id, Promise.resolve(datos)); return id;
}
