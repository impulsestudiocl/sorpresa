const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
const IG = "https://www.instagram.com/papeleria_lasorpresa/";
const porId = id => PRODUCTOS.find(p => p.id === id);
const foto = p => `<img src="img/${p.id}.webp" alt="" loading="lazy" class="${p.recorte ? "recorte" : "copia"}">`;

/* Repisas */
let categoria = "";
function pintarRepisas() {
  const lista = PRODUCTOS.filter(p => !categoria || p.cat === categoria);
  $("#repisas").innerHTML = lista.map(p =>
    `<li><button type="button" data-ver="${p.id}"><span class="puesto">${foto(p)}</span><span class="etiqueta">${p.nombre}</span></button></li>`).join("");
  $("#cuantos").textContent = `${lista.length} productos`;
  $$("#filtros button").forEach(b => b.setAttribute("aria-pressed", b.dataset.cat === categoria));
}
$("#filtros").innerHTML = [["", "Todo"], ...Object.entries(CATEGORIAS)].map(([k, v]) => `<button type="button" data-cat="${k}">${v}</button>`).join("");
$("#filtros").onclick = e => { const b = e.target.closest("button"); if (b) { categoria = b.dataset.cat; pintarRepisas(); } };
pintarRepisas();

/* Lista guardada en el navegador */
const CLAVE = "sorpresa-lista";
let lista = [];
try { lista = JSON.parse(localStorage.getItem(CLAVE) || "[]").filter(porId); } catch { }
function guardar() {
  try { localStorage.setItem(CLAVE, JSON.stringify(lista)); } catch { }
  $("#n-lista").textContent = lista.length;
  $("#lista-items").innerHTML = lista.map(id => { const p = porId(id); return `<li>${foto(p)}<span>${p.nombre}</span><button type="button" data-quitar="${id}" aria-label="Quitar ${p.nombre}">Quitar</button></li>`; }).join("");
  $("#lista-vacia").hidden = lista.length > 0;
  $("#lista-enviar").hidden = !lista.length;
}
const alternar = id => { lista = lista.includes(id) ? lista.filter(x => x !== id) : [...lista, id]; guardar(); };
const mensaje = () => "Hola, vi estos productos en su página y quiero saber el precio y en qué local están:\n" + lista.map(id => "- " + porId(id).nombre).join("\n");
guardar();

/* Ficha de producto */
let abierto = null;
const DIAS = { bolsos: "los lunes y martes", peluches: "los martes y jueves" };
function verProducto(id) {
  const p = porId(id); abierto = id;
  $("#ficha-foto").innerHTML = foto(p);
  $("#ficha-foto").classList.toggle("con-copia", !p.recorte);
  $("#ficha-nombre").textContent = p.nombre;
  $("#ficha-texto").textContent = p.texto;
  $("#ficha-dia").textContent = `Tiene 20% de descuento ${DIAS[p.cat] || "los martes"}.`;
  $("#ficha-post").href = `https://www.instagram.com/p/${p.post}/`;
  botonFicha();
  if (!$("#ficha").open) $("#ficha").showModal();
}
const botonFicha = () => $("#ficha-lista").textContent = lista.includes(abierto) ? "Quitar de mi lista" : "Agregar a mi lista";
$("#ficha-lista").onclick = () => { alternar(abierto); botonFicha(); };

document.addEventListener("click", e => {
  const t = e.target.closest("[data-ver],[data-quitar],[data-cerrar],[data-lista]");
  if (t?.dataset.ver) verProducto(t.dataset.ver);
  else if (t?.dataset.quitar) { alternar(t.dataset.quitar); $("#lista h2").focus(); }
  else if (t && "lista" in t.dataset) { $("#aviso").textContent = ""; $("#lista").showModal(); }
  else if (t || e.target.matches("dialog")) e.target.closest("dialog").close();
});
$("#lista-copiar").onclick = async () => {
  try { await navigator.clipboard.writeText(mensaje()); $("#aviso").textContent = "Lista copiada. Pégala en el mensaje de Instagram."; }
  catch { $("#aviso").textContent = mensaje(); }
};

/* Hoy en la agenda (hora de Chile) */
const hoy = new Date(new Date().toLocaleString("en-US", { timeZone: "America/Santiago" })).getDay();
const dia = $(`#agenda [data-dias~="${hoy}"]`);
dia.classList.add("hoy"); dia.setAttribute("aria-current", "date");

/* La caja */
let ultimo = null;
$("#caja").onclick = () => {
  const caja = $("#caja"), quietos = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let p; do p = PRODUCTOS[Math.random() * PRODUCTOS.length | 0]; while (p.id === ultimo || !p.recorte);
  ultimo = p.id;
  const sacar = () => {
    $("#premio").innerHTML = foto(p).replace(' loading="lazy"', "");
    $("#premio-nombre").textContent = p.nombre;
    $("#premio-ver").dataset.ver = p.id; $("#premio-ver").hidden = false;
    $("#caja-texto").textContent = "Sacar otra";
    caja.classList.add("abierta");
  };
  if (caja.classList.contains("abierta") && !quietos) { caja.classList.remove("abierta"); setTimeout(sacar, 380); } else sacar();
};
