/* ============================================================
   PREMIOS MOO — votar de una en una
   Una categoría por pantalla y, al final, la papeleta para repasar.
   Guardar los votos es cosa de script.js; aquí solo se pasa de pantalla.
============================================================ */
import { el } from "./resultados.js";

// La pregunta y el color de cada categoría (el color es el del fondo de su dibujo)
const ESTILO = {
  "MVP Laponia": ["¿Quién fue el alma de Laponia?", "#211c10"],
  "MVP Budaviena": ["¿Quién se salió entre Budapest y Viena?", "#6b4d12"],
  "MVP Zadar": ["¿Quién hizo que Zadar fuera Zadar?", "#ffdf8c"],
  "MVP Pisa-Florencia": ["¿Quién brilló en Pisa y Florencia?", "#f7f1e1"],
  "Personaje de Erasmus": ["¿A quién de fuera no vamos a olvidar?", "#e2b13c"],
  "Mamá o papá del grupo": ["¿Quién cuida de todos?", "#f7f1e1"],
  "Palabra o frase": ["¿Qué hemos repetido hasta gastarlo?", "#211c10"],
  "Vídeo": ["¿Cuál has visto mil veces?", "#e2b13c"],
  "Foto": ["¿Cuál habría que enmarcar?", "#f7f1e1"],
  "Gracioso": ["¿Con quién te ríes más?", "#211c10"],
  "Borrachi": ["¿Quién dice «solo una» y nunca es una?", "#f7f1e1"],
  "Fiestero": ["¿Quién cierra siempre el sitio?", "#211c10"],
  "Frito": ["¿Quién tiene el cerebro vuelta y vuelta?", "#e2b13c"],
  "Fail del año": ["¿Cuál fue la pinchada más gorda?", "#f7f1e1"],
  "Mejor momento del año": ["¿Qué repetirías mañana mismo?", "#e2b13c"],
  "Peor momento del año": ["¿Qué no quieres volver a vivir?", "#211c10"],
  "Putero": ["¿Quién va a por todas?", "#ffdf8c"],
  "Fomero": ["¿Quién no soporta perderse un plan?", "#211c10"],
  "Funado": ["¿A quién hemos cancelado más veces?", "#8a6414"],
  "Mensaje": ["¿Cuál pasará a la historia del grupo?", "#e2b13c"],
  "Dúo o trío": ["¿Quiénes no se separan ni para ir al baño?", "#f7f1e1"],
  "Mote": ["¿Cuál ha sustituido ya al nombre?", "#211c10"],
  "Cuñao": ["¿Quién sabe de todo sin que le pregunten?", "#e2b13c"]
};

const OSCUROS = ["#211c10", "#6b4d12", "#8a6414"];
const PAPELETA = "papeleta";

const tira = document.getElementById("tiraPasos");
const atras = document.getElementById("pasoAtras");
const siguiente = document.getElementById("pasoSiguiente");
const enviar = document.getElementById("enviarVotacion");

let datos = null;      // { wrapper, categorias, cerrados, voto, imagen, foto }
let actual = null;     // categoría que se ve ahora, o PAPELETA
let espera = 0;

/* Pantalla de una categoría: dibujo a un lado, pregunta y opciones al otro */
export function crearPaso(categoria, imagen, opciones, votoCerrado) {
  const [pregunta = "", fondo = "#211c10"] = ESTILO[categoria] || [];
  const dibujo = new Image();
  dibujo.className = "paso-dibujo";
  dibujo.src = imagen;
  dibujo.alt = "";
  const titulo = el("h3", "", categoria);
  titulo.tabIndex = -1;

  const paso = el("section", "paso", [
    dibujo,
    el("div", "paso-lado", [
      el("div", "paso-titulo", [titulo, el("p", "", votoCerrado ? `Voto cerrado: ${votoCerrado}` : pregunta)]),
      opciones
    ])
  ]);
  paso.dataset.paso = categoria;
  paso.style.setProperty("--fondo", fondo);
  paso.classList.toggle("oscuro", OSCUROS.includes(fondo));
  paso.classList.toggle("con-fotos", opciones.classList.contains("fotos"));
  return paso;
}

/* Se llama cada vez que script.js pinta la votación */
export function montarPasos(nuevos) {
  clearTimeout(espera);
  datos = nuevos;
  tira.replaceChildren(...datos.categorias.map(categoria => {
    const boton = el("button", "", [new Image()]);
    boton.type = "button";
    boton.dataset.ir = categoria;
    boton.addEventListener("click", () => irAPaso(categoria));
    return boton;
  }));
  const papeleta = el("section", "paso papeleta");
  papeleta.dataset.paso = PAPELETA;
  datos.wrapper.append(papeleta);
  irAPaso(datos.categorias.find(c => !datos.voto(c)) || PAPELETA, false);
}

export function irAPaso(destino, mover = true) {
  clearTimeout(espera);
  actual = destino;
  const enPapeleta = destino === PAPELETA;
  if (enPapeleta) pintarPapeleta();
  datos.wrapper.querySelectorAll(".paso").forEach(p => p.classList.toggle("activo", p.dataset.paso === destino));

  atras.hidden = destino === datos.categorias[0];
  siguiente.hidden = enPapeleta;
  siguiente.textContent = destino === datos.categorias.at(-1) ? "Ver papeleta" : "Siguiente";
  enviar.hidden = !enPapeleta;
  pintarTira();

  if (!mover) return;
  window.scrollTo({ top: 0 });
  datos.wrapper.querySelector(".paso.activo h3")?.focus({ preventScroll: true });
}

/* Al tocar una opción: se ve la marca un momento y pasa sola a la siguiente sin votar */
export function trasVotar(categoria) {
  clearTimeout(espera);
  pintarTira();
  if (!datos.voto(categoria)) return;
  const i = datos.categorias.indexOf(categoria);
  const orden = [...datos.categorias.slice(i + 1), ...datos.categorias.slice(0, i)];
  espera = setTimeout(() => {
    if (actual === categoria) irAPaso(orden.find(c => !datos.voto(c)) || PAPELETA);
  }, 650);
}

/* La tira de arriba se va llenando con las caras que votas */
function pintarTira() {
  tira.querySelectorAll("button").forEach(boton => {
    const categoria = boton.dataset.ir, voto = datos.voto(categoria), aqui = categoria === actual;
    boton.firstChild.src = (voto && datos.foto(categoria, voto)) || datos.imagen(categoria);
    boton.firstChild.alt = "";
    boton.classList.toggle("votada", Boolean(voto));
    boton.setAttribute("aria-label", `${categoria}: ${voto || "sin votar"}`);
    if (aqui) {
      boton.setAttribute("aria-current", "step");
      tira.scrollTo({ left: boton.offsetLeft - tira.clientWidth / 2 + boton.offsetWidth / 2, behavior: "smooth" });
    } else {
      boton.removeAttribute("aria-current");
    }
  });
}

function pintarPapeleta() {
  const cerrada = datos.categorias.every(c => datos.cerrados[c]);
  const titulo = el("h3", "", "Tu papeleta");
  titulo.tabIndex = -1;
  const faltan = datos.categorias.filter(c => !datos.voto(c)).length;
  const texto = cerrada ? "Tus votos están enviados y cerrados. Nos vemos en la gala."
    : faltan ? `Te ${faltan === 1 ? "falta 1 categoría" : `faltan ${faltan} categorías`} por votar.`
    : "Repásala. Si quieres cambiar algo, tócalo antes de enviar.";

  const lista = el("div", "papeleta-lista", datos.categorias.map(categoria => {
    const voto = datos.voto(categoria);
    const dibujo = new Image();
    dibujo.src = datos.imagen(categoria);
    dibujo.alt = "";
    const fila = el("button", "papeleta-fila", [dibujo, el("span", "", [el("small", "", categoria), el("strong", "", voto || "Sin votar")])]);
    const foto = voto && datos.foto(categoria, voto);
    if (foto) {
      const cara = new Image();
      cara.className = "papeleta-cara";
      cara.src = foto;
      cara.alt = "";
      fila.append(cara);
    }
    fila.type = "button";
    fila.classList.toggle("falta", !voto);
    fila.addEventListener("click", () => irAPaso(categoria));
    return fila;
  }));

  datos.wrapper.querySelector(".papeleta").replaceChildren(el("div", "paso-titulo", [titulo, el("p", "", texto)]), lista);
}

siguiente.addEventListener("click", () => {
  irAPaso(datos.categorias[datos.categorias.indexOf(actual) + 1] || PAPELETA);
});
atras.addEventListener("click", () => {
  const i = actual === PAPELETA ? datos.categorias.length : datos.categorias.indexOf(actual);
  irAPaso(datos.categorias[Math.max(0, i - 1)]);
});
