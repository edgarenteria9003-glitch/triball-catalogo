// Lo que comparten todas las pantallas.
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
export const carritoVacio = () => ({ id: crypto.randomUUID(), paso: 'lista', items: [], producto: null, encargo: false, color: '', cliente: '', telefono: '', vendedor: '', factura: '', nota: '', entrega: '', pagos: [], recibe: '', orden: null, hecho: null });
export const conteoVacio = () => ({ producto: null, color: '', valores: {}, motivos: {}, revisar: false });
export const S = { vista: 'vender', producto: null, marcada: null, busca: '', color: '', codigo: null, entrada: { proveedor: '', items: [] }, conteo: conteoVacio(), carrito: carritoVacio(),
  venta: null, accion: null, rango: 'hoy', mes: hoy().slice(0, 8) + '01', marcadas: [], etiquetas: [], negocio: null };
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
  let l = G.D.productos.filter(p => q.every(w => plano(p.nombre + ' ' + p.cat).includes(w)));
  if (!q.length) l = l.filter(p => total(p) > 0);
  l = l.slice().sort((a, b) => (total(b) > 0) - (total(a) > 0));
  if (!l.length) return q.length ? `<p class="suave">No aparece “${esc(S.busca)}”. Revisa el nombre o escanea otra vez.</p>` : '';
  return `<ul class="lista">${l.slice(0, 30).map(p => `<li><button data-a="elegir" data-id="${p.id}">${mini(p)}<span class="txt"><b>${esc(p.nombre)}</b><span class="suave chico">${esc(p.cat)} · ${precio(p.precio)}${p.activo ? '' : ' · Oculto'}</span></span>
    <span class="chico ${total(p) ? 'hay' : 'suave'}">${total(p) ? total(p) + ' en tienda' : contado(p) ? 'Por encargo' : 'Sin contar'}</span></button></li>`).join('')}</ul>
    ${l.length > 30 ? `<p class="suave chico">Hay ${l.length - 30} más. Escribe el nombre para encontrarlos.</p>` : ''}`;
}
export const barra = (nombre, valor, max, texto = plata(valor)) => `<div class="barra"><span>${esc(nombre)}</span><b>${texto}</b><i style="width:${max > 0 ? Math.max(0, valor / max * 100) : 0}%"></i></div>`;
export const campo = (id, texto, valor = '', mas = '') => `<div><label for="${id}">${texto}</label><input id="${id}" autocomplete="off" value="${esc(valor)}" ${mas}></div>`;
export const campoPlata = (id, texto, valor = '') => campo(id, texto, valor ? miles(valor) : '', 'inputmode="numeric" data-plata placeholder="0"');
export const chipsMedio = (l, accion, x) => `<div class="chips">${l.map(m => `<button data-a="${accion}" data-m="${esc(m.nombre)}" aria-pressed="${!!x?.includes(m.nombre)}">${esc(m.nombre)}</button>`).join('')}</div>`;
