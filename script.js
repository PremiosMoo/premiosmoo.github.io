/* ============================================
   PREMIOS MOO — login, votos y resultados
============================================ */
import {
  el, prepararResultados, pintarResultados, votosDeEjemplo, VOTOS_POR_CATEGORIA, unirVotos, separarVotos, enLetras
} from "./resultados.js?v=20261217a";
import { crearPaso, montarPasos, irAPaso, trasVotar } from "./votar.js?v=20261217a";

// Enlace de la hoja de Google donde se guardan los votos (termina en /exec).
// Si está vacío, la web va en modo prueba: los votos se quedan en este navegador.
const URL_HOJA = "https://script.google.com/macros/s/AKfycbzm0ofHLVTdkwL5vXXm-OuFfy3U5VMuwq-QNidOfcfRfTMvNoEGkknv3ETnrSUM4HQq/exec";

async function pedirALaHoja(accion, datos = {}) {
  const respuesta = await fetch(URL_HOJA, {
    method: "POST",
    body: JSON.stringify({
      accion,
      usuario: localStorage.getItem("usuarioLogueado"),
      clave: localStorage.getItem("claveMoo"),
      ...datos
    })
  });
  const json = await respuesta.json();
  if (json.error) throw new Error(json.error);
  return json.votos;
}

/* ============================
   COLLAGE LOGIN
============================ */
(function () {
  const IMAGES = [
    "fotos/grupo/1.jpg", "fotos/grupo/2.jpg", "fotos/grupo/7.jpg", "fotos/grupo/9.jpg", "fotos/grupo/10.jpg", "fotos/grupo/14.jpg", "fotos/grupo/15.jpg", "fotos/grupo/19.jpg", "fotos/grupo/24.jpg", "fotos/grupo/27.jpg", "fotos/grupo/28.jpg", "fotos/grupo/30.jpg", "fotos/grupo/34.jpg", "fotos/grupo/35.jpg", "fotos/grupo/39.jpg", "fotos/grupo/42.jpg", "fotos/grupo/43.jpg", "fotos/grupo/44.jpg", "fotos/grupo/47.jpg", "fotos/grupo/48.jpg", "fotos/grupo/49.jpg", "fotos/grupo/52.jpg", "fotos/grupo/56.jpg", "fotos/grupo/63.jpg", "fotos/grupo/67.jpg", "fotos/grupo/72.jpg", "fotos/grupo/92.jpg", "fotos/grupo/99.jpg", "fotos/grupo/104.jpg", "fotos/grupo/107.jpg", "fotos/grupo/109.jpg", "fotos/grupo/111.jpg", "fotos/grupo/116.jpg", "fotos/grupo/124.jpg", "fotos/grupo/125.jpg", "fotos/grupo/129.jpg", "fotos/grupo/135.jpg", "fotos/grupo/138.jpg", "fotos/grupo/140.jpg", "fotos/grupo/142.jpg", "fotos/grupo/143.jpg", "fotos/grupo/145.jpg", "fotos/grupo/152.jpg", "fotos/grupo/155.jpg", "fotos/grupo/157.jpg", "fotos/grupo/162.jpg", "fotos/grupo/168.jpg", "fotos/grupo/173.jpg", "fotos/grupo/177.jpg", "fotos/grupo/187.jpg", "fotos/grupo/199.jpg", "fotos/grupo/201.jpg", "fotos/grupo/203.jpg", "fotos/grupo/219.jpg"
  ];   // fotos del mural del login: "fotos/login/1.jpg", ...

  const cont = document.getElementById('loginCollage');
  if (!cont) return;

  // Barajar las fotos
  for (let i = IMAGES.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [IMAGES[i], IMAGES[j]] = [IMAGES[j], IMAGES[i]];
  }

  // Crear figuras
  IMAGES.slice(0, 12).forEach(src => {
    const fig = document.createElement('figure');
    fig.className = 'tile';
    const rot = (Math.random() * 6 - 3).toFixed(1);
    fig.style.setProperty('--r', rot + 'deg');

    const crop = document.createElement('div');
    crop.className = 'crop';

    const img = new Image();
    img.src = src;
    img.alt = '';

    crop.appendChild(img);
    fig.appendChild(crop);
    cont.appendChild(fig);
  });
})();

/* ============================
   LOGIN + USUARIOS PERMITIDOS
============================ */
// Participantes. Las contraseñas NO van aquí: las comprueba la hoja de Google (Extensiones > Apps Script).
const loginMap = {
  "Pol": { avatar: "fotos/participantes/caras/pol.jpg" },
  "Asier": { avatar: "fotos/participantes/caras/asier.jpg" },
  "Manu": { avatar: "fotos/participantes/caras/manu.jpg" },
  "Isa": { avatar: "fotos/participantes/caras/isa.jpg" },
  "Aimara": { avatar: "fotos/participantes/caras/aimara.jpg" },
  "Burdallo": { avatar: "fotos/participantes/caras/burdallo.jpg" },
  "Lucas": { avatar: "fotos/participantes/caras/lucas.jpg" },
  "Carlota": { avatar: "fotos/participantes/caras/carlota.jpg" },
  "Isidro": { avatar: "fotos/participantes/caras/isidro.jpg" },
  "Pepe": { avatar: "fotos/participantes/caras/pepe.jpg" }
};

/* ============================
   PINTAR PERFIL EN CABECERA
============================ */
function mostrarPerfil(nombre) {
  const info = loginMap[nombre] || {};
  document.getElementById("nombreUsuario").textContent = nombre;
  document.getElementById("avatarUsuario").src = info.avatar || "fotos/default-user.png";
  document.getElementById("perfilUsuario").style.display = "flex";
}

/* ============================
   LOGIN: primero eliges tu cara, luego pones tu clave
============================ */
function elegirCara(nombre) {
  const info = loginMap[nombre];
  document.getElementById("loginUser").value = info ? nombre : "";
  document.getElementById("loginPass").value = "";
  document.getElementById("loginError").style.display = "none";
  document.getElementById("loginElegir").hidden = Boolean(info);
  document.getElementById("loginClave").hidden = !info;
  if (!info) return;
  document.getElementById("elegidoFoto").src = info.avatar;
  document.getElementById("elegidoNombre").textContent = nombre;
  document.getElementById("loginPass").focus();
}

Object.entries(loginMap).forEach(([nombre, info]) => {
  const boton = document.createElement("button");
  boton.type = "button";
  boton.className = "cara";
  const foto = new Image();
  foto.src = info.avatar;
  foto.alt = "";
  const texto = document.createElement("span");
  texto.textContent = nombre;
  boton.append(foto, texto);
  boton.addEventListener("click", () => elegirCara(nombre));
  document.getElementById("loginCaras").append(boton);
});

document.getElementById("loginCambiar").addEventListener("click", () => {
  const antes = Object.keys(loginMap).indexOf(document.getElementById("loginUser").value);
  elegirCara(null);
  document.querySelectorAll(".cara")[antes]?.focus();
});

document.getElementById("loginVer").addEventListener("click", (e) => {
  const campo = document.getElementById("loginPass");
  const ver = campo.type === "password";
  campo.type = ver ? "text" : "password";
  e.currentTarget.textContent = ver ? "Ocultar" : "Ver";
});

document.getElementById("loginForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const nombre = document.getElementById("loginUser").value;
  const campo = document.getElementById("loginPass");
  const error = document.getElementById("loginError");
  const boton = document.getElementById("btnLogin");
  const clave = campo.value.trim().toLowerCase();
  if (!loginMap[nombre] || boton.disabled) return;

  error.style.display = "none";
  boton.disabled = true;
  boton.textContent = "Entrando…";
  let fallo = "";
  try {
    await pedirALaHoja("misVotos", { usuario: nombre, clave });
  } catch (err) {
    fallo = err.message === "CLAVE"
      ? "Esa no es tu contraseña. Prueba otra vez."
      : "No se ha podido conectar. Mira tu internet y prueba otra vez.";
  }
  boton.disabled = false;
  boton.textContent = "Entrar a la gala";

  if (fallo) {
    error.textContent = fallo;
    error.style.display = "block";
    campo.select();
    return;
  }

  localStorage.setItem("usuarioLogueado", nombre);
  localStorage.setItem("claveMoo", clave);
  mostrarPerfil(nombre);
  controlarAccesoResultados();
  document.getElementById("login").style.display = "none";
  document.getElementById("appContent").style.display = "block";
  mostrarSeccion("inicio");
  window.actualizarEstadoBotonVotacion?.()?.catch?.(console.error);
});

/* ============================
   CONTROL DE ACCESO 
============================ */
// Administradores: los únicos que ven los resultados
const ADMINS = ["Asier", "Aimara"];

function esAdmin() {
  return ADMINS.includes(localStorage.getItem("usuarioLogueado"));
}

function controlarAccesoResultados() {
  document.getElementById("btnResultados").hidden = !esAdmin();
}

/* ============================
   UTILIDADES LOGOUT
============================ */
function closeAllModalsAndMedia() {
  const modals = [
    document.getElementById("modalParticipante"),
    document.getElementById("modalCategoria"),
    document.getElementById("videoLightbox")
  ];
  modals.forEach(m => { if (m) m.style.display = "none"; });

  const v = document.getElementById("lightboxVideo");
  if (v) {
    try { v.pause(); } catch {}
    v.removeAttribute("src");
    v.removeAttribute("poster");
    v.load?.();
  }

  document.body.style.overflow = "";
}

function stopAllInlineVideos(scope = document) {
  scope.querySelectorAll("video").forEach(vid => {
    try { vid.pause(); } catch {}
    const src = vid.getAttribute("src");
    if (src) {
      vid.removeAttribute("src");
      vid.load?.();
    }
  });
}

function hideAllSectionsExceptLogin() {
  document.querySelectorAll(".seccion").forEach(s => s.style.display = "none");

  const login = document.getElementById("login");
  login.style.display = "block";

  elegirCara(null);
}

function resetUrlAndScroll() {
  if (history.pushState) {
    const clean = location.pathname;
    history.pushState(null, "", clean);
  }
  window.scrollTo({ top: 0, behavior: "auto" });
  document.activeElement?.blur?.();
}

/* ============================
   LOGOUT
============================ */
function logout() {
  localStorage.removeItem("usuarioLogueado");
  localStorage.removeItem("claveMoo");
  _votacionPintada = "";
  pintarVotacion();

  document.getElementById("perfilUsuario").style.display = "none";

  closeAllModalsAndMedia();
  stopAllInlineVideos();

  document.getElementById("appContent").style.display = "none";

  hideAllSectionsExceptLogin();

  resetUrlAndScroll();
}

document.getElementById("perfilUsuario")?.addEventListener("click", () => {
  if (confirm("¿Cerrar sesión?")) logout();
});

/* ============================
   NAVEGACIÓN ENTRE SECCIONES
============================ */
function mostrarSeccion(seccion) {
  const necesitaLogin = !["login","inicio","participantes","categorias"].includes(seccion);
  const user = localStorage.getItem("usuarioLogueado");

  if (necesitaLogin && !user) seccion = "login";

  // mostrar/ocultar cascada imágenes laterales
  const leftHero  = document.querySelector(".hero-marquee.izquierda");
  const rightHero = document.querySelector(".hero-marquee.derecha");

  if (leftHero && rightHero) {
    if (seccion === "inicio") {
      leftHero.style.display = "block";
      rightHero.style.display = "block";
    } else {
      leftHero.style.display = "none";
      rightHero.style.display = "none";
    }
  }

  document.querySelectorAll(".seccion").forEach(s => s.style.display = "none");
  document.getElementById(seccion).style.display = "block";
  window.scrollTo({ top: 0, behavior: "smooth" });

  if (seccion === "login") {
    elegirCara(null);
  }

  if (seccion === "resultados") cargarResultados?.();
}

/* ============================
   SESIÓN RECORDADA
============================ */
window.addEventListener("DOMContentLoaded", async () => {
  const user = localStorage.getItem("usuarioLogueado");

  if (user && loginMap[user] && (!URL_HOJA || localStorage.getItem("claveMoo"))) {
    mostrarPerfil(user);
    controlarAccesoResultados();

    document.getElementById("login").style.display = "none";
    document.getElementById("appContent").style.display = "block";

    mostrarSeccion("inicio");

    if (window.actualizarEstadoBotonVotacion) {
      await window.actualizarEstadoBotonVotacion();
    }
  } else {
    document.getElementById("login").style.display = "block";
    document.getElementById("appContent").style.display = "none";
  }
});


/* ============================
   VIDEO LIGHTBOX — CIERRE HARD
============================ */
window.closeVideoLightboxHard = function () {
  const modal = document.getElementById("videoLightbox");
  const video = document.getElementById("lightboxVideo");
  if (!modal || !video) return;

  try { video.pause(); } catch {}

  video.removeAttribute("src");
  video.removeAttribute("poster");
  video.load?.();

  modal.hidden = true;
  document.body.style.overflow = "";
};

/* ============================
   VIDEO LIGHTBOX — LISTENERS
============================ */
(() => {
  const modal = document.getElementById("videoLightbox");
  if (!modal || modal.dataset.bound) return; 
  modal.dataset.bound = "1";

  const video = document.getElementById("lightboxVideo");

  function closeVideoLightbox() {
    try { video.pause(); } catch {}
    video.removeAttribute("src");
    video.removeAttribute("poster");
    video.load?.();
    modal.hidden = true;
    document.body.style.overflow = "";
  }

  // Cerrar al hacer clic fuera
  modal.addEventListener("click", (e) => {
    if (e.target.id === "videoLightbox") closeVideoLightbox();
  });

  // Evitar cierre al clicar dentro del modal
  modal.querySelector(".video-modal__inner")?.addEventListener("click", (e) => {
    e.stopPropagation();
  });

  // Botón X
  modal.querySelector(".video-modal__close")?.addEventListener("click", (e) => {
    e.preventDefault();
    e.stopPropagation();
    closeVideoLightbox();
  });

  // Tecla ESC
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !modal.hidden) closeVideoLightbox();
  });
})();
/* ============================================
   HERO LATERAL — CASCADA INFINITA DE IMÁGENES
============================================ */
(function () {
  const SEGUNDOS_POR_FOTO = 6;       // velocidad (menos = mas rapido)
  const FOTOS_POR_LADO = 60;         // fotos por columna

  const TOTAL_FOTOS = 221;           // fotos/tiras/1.jpg ... 221.jpg
  const QUITADAS = [];               // numeros que no deben salir, ej: [12, 57]

  const TODAS = Array.from({ length: TOTAL_FOTOS }, (_, i) => i + 1)
    .filter(n => !QUITADAS.includes(n))
    .map(n => `fotos/tiras/${n}.jpg`);

  // Videos sin sonido: videos/1.mp4 ... con su portada videos/1.jpg. Cada numero es ancho / alto.
  // Para quitar uno, borra su linea.
  const VIDEOS = [
    [1, 0.5625],
    [2, 1.7792],
    [3, 1.7792],
    [4, 0.5583],
    [5, 1.7792],
    [6, 0.5625],
    [7, 0.5625],
    [8, 1.7792],
    [9, 0.5625],
    [10, 1.7625],
    [11, 1.7792],
    [12, 1.7792],
    [13, 0.5625],
    [14, 0.5625],
    [15, 0.5625],
    [16, 0.5625],
    [17, 0.5625],
    [18, 0.5625]
  ];

  // Solo se cargan y se reproducen los videos que estan a la vista
  const vigilante = new IntersectionObserver(entradas => entradas.forEach(({ target: video, isIntersecting }) => {
    if (!isIntersecting) { video.pause(); return; }
    if (!video.getAttribute("src")) video.src = video.dataset.src;
    video.play().catch(() => {});   // si el movil no deja, se queda la portada
  }), { rootMargin: "0px 150px" });

  function crearVideo([numero, proporcion]) {
    const video = document.createElement("video");
    video.muted = true;
    video.loop = true;
    video.playsInline = true;
    video.setAttribute("muted", "");
    video.setAttribute("playsinline", "");
    video.preload = "none";
    video.poster = `videos/${numero}.jpg`;
    video.dataset.src = `videos/${numero}.mp4`;
    video.style.aspectRatio = proporcion;
    vigilante.observe(video);
    return video;
  }

  // Reparte los videos entre las fotos, a la misma distancia unos de otros
  function intercalar(fotos, videos) {
    const tira = fotos.slice();
    const hueco = (fotos.length + videos.length) / (videos.length || 1);
    videos.forEach((v, i) => tira.splice(Math.floor(i * hueco) + 1, 0, v));
    return tira;
  }

  function mezclar(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function crearHeroMarquee(selector, imagenes, direccion = "up") {
    const cont = document.querySelector(selector + " .hero-stage");
    if (!cont) return;

    cont.innerHTML = "";
    // duplicado para scroll infinito
    const total = imagenes;
    [...total, ...total].forEach(src => {
      const div = document.createElement("div");
      div.className = "hero-polaroid";
      if (Array.isArray(src)) {
        div.appendChild(crearVideo(src));
      } else {
        const img = new Image();
        img.src = src;
        div.appendChild(img);
      }
      cont.appendChild(div);
    });

    cont.style.animation = `${direccion === "up" ? "scrollCascadaUp" : "scrollCascadaDown"} ${total.length * SEGUNDOS_POR_FOTO}s linear infinite`;
  }

  function initLaterales() {
    // se barajan todas juntas y cada tira coge las suyas, sin repetir entre ellas
    vigilante.disconnect();
    const mezcladas = mezclar(TODAS);
    const videos = mezclar(VIDEOS);
    const mitad = Math.ceil(videos.length / 2);
    const lado = Math.min(FOTOS_POR_LADO - mitad, Math.floor(mezcladas.length / 2));
    crearHeroMarquee(".hero-marquee.izquierda", intercalar(mezcladas.slice(0, lado), videos.slice(0, mitad)), "up");
    crearHeroMarquee(".hero-marquee.derecha", intercalar(mezcladas.slice(lado, lado * 2), videos.slice(mitad)), "down");
  }

  // Cambiar aleatorio al cambiar de pestaña
  document.querySelectorAll("nav button, nav .btn").forEach(btn => {
    btn.addEventListener("click", initLaterales);
  });

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initLaterales);
  } else {
    initLaterales();
  }
})();


/* ============================================
   CAMBIO DE SECCIÓN
============================================ */
window.mostrarSeccion = async function (seccion) {

  // Bloqueo por login
  const necesitaLogin = !["login","inicio","participantes","categorias"]
    .includes(seccion);
  const user = localStorage.getItem("usuarioLogueado");

  if (necesitaLogin && !user) seccion = "login";
  if (seccion === "resultados" && !esAdmin()) seccion = "inicio";

  // Ocultar todas y mostrar la seleccionada
  document.querySelectorAll(".seccion").forEach(sec => sec.style.display = "none");
  const destino = document.getElementById(seccion);
  if (destino) destino.style.display = "block";

  // Scroll top
  window.scrollTo({ top: 0, behavior: "smooth" });

  // RESULTADOS
  if (seccion === "resultados" && typeof cargarResultados === "function") {
    cargarResultados();
  }

  // TU VOTACIÓN
  if (seccion === "tu-votacion" && typeof cargarTuVotacion === "function") {
    cargarTuVotacion();
  }

  // Estilos especiales para la pestaña "votacion"
  if (seccion === "votacion") {
    document.body.classList.add("tab-votacion");
  } else {
    document.body.classList.remove("tab-votacion");
  }

  // Botón de votar
  if (seccion === "votacion" && window.actualizarEstadoBotonVotacion) {
    await window.actualizarEstadoBotonVotacion();
  }
};
/* ============================================
   TU VOTACIÓN — CARGA DE VOTOS Y NOMINACIONES
============================================ */

async function cargarTuVotacion() {
  const user = localStorage.getItem("usuarioLogueado");
  const sec       = document.getElementById("tu-votacion");
  const boxSimple = document.getElementById("tuVotacion-simple");
  const emptyBox  = document.getElementById("tuVotacion-empty");
  const subtitle  = document.getElementById("tuVotacion-subtitle");

  if (!sec || !boxSimple || !emptyBox) return;

  // Si no hay login → manda a login
  if (!user) {
    subtitle.textContent  = "";
    boxSimple.innerHTML   = "";
    emptyBox.style.display = "block";
    emptyBox.textContent   = "Debes iniciar sesión para ver tu votación.";
    mostrarSeccion("login");
    return;
  }

  // Estado inicial
  boxSimple.innerHTML  = "<p>Cargando…</p>";
  emptyBox.style.display = "none";
  subtitle.textContent = `Usuario: ${user}`;

  try {
    /* ============================================
       1) VOTACIÓN SIMPLE — ÚLTIMO VOTO POR CATEGORÍA
    ============================================= */
    const ultimosPorCat = {};
    (await leerVotos(user)).forEach(data => {
      const cat = data.categoria;
      const ts  = data.ts;

      if (!ultimosPorCat[cat] || ts > ultimosPorCat[cat].ts) {
        ultimosPorCat[cat] = { voto: data.voto, ts };
      }
    });

    if (Object.keys(ultimosPorCat).length === 0) {
      boxSimple.innerHTML = "<p>No hay votos registrados aún.</p>";
    } else {
      const ul = document.createElement("ul");

      Object.entries(ultimosPorCat)
        .sort(([a],[b]) => a.localeCompare(b))
        .forEach(([categoria, { voto }]) => {
          const li = document.createElement("li");
          li.textContent = `${categoria}: ${voto}`;
          ul.appendChild(li);
        });

      boxSimple.innerHTML = "";
      boxSimple.appendChild(ul);
    }


    /* ============================================
       3) ¿Está todo vacío?
    ============================================= */
    const vacioSimple = boxSimple.textContent.includes("No hay votos");

    emptyBox.style.display = vacioSimple ? "block" : "none";

  } catch (e) {
    console.error("Error cargando 'Tu votación':", e);
    boxSimple.innerHTML = "<p>Error cargando tus votos.</p>";
  }
}
/* ============================================
   REFRESCAR "TU VOTACIÓN"
============================================ */

const btnRefresh = document.getElementById("tuVotacion-refresh");
if (btnRefresh && !btnRefresh.dataset.bound) {
  btnRefresh.dataset.bound = "1";
  btnRefresh.addEventListener("click", cargarTuVotacion);
}

// Exponer función al window
window.cargarTuVotacion = cargarTuVotacion;


/* ============================================
   CABECERAS CON IMAGEN PARA CADA CATEGORÍA
============================================ */

const DEFAULT_PLACA = "fotos/logo-moo.svg";

const categoryImages = {
  "MVP Laponia": "fotos/categorias/mvp-laponia.svg",
  "MVP Budaviena": "fotos/categorias/mvp-budaviena.svg",
  "MVP Zadar": "fotos/categorias/mvp-zadar.svg",
  "MVP Pisa-Florencia": "fotos/categorias/mvp-pisaflorencia.svg",
  "Mamá o papá del grupo": "fotos/categorias/mama.svg",
  "Palabra": "fotos/categorias/palabra2.svg",
  "Frase": "fotos/categorias/palabra.svg",
  "Vídeo": "fotos/categorias/video.svg",
  "Foto": "fotos/categorias/foto.svg",
  "Gracioso": "fotos/categorias/gracioso.svg",
  "Borrachi": "fotos/categorias/borrachi.svg",
  "Fiestero": "fotos/categorias/fiestero.svg",
  "Frito": "fotos/categorias/frito.svg",
  "Fail del año": "fotos/categorias/fail.svg",
  "Mejor momento del año": "fotos/categorias/mejor.svg",
  "Peor momento del año": "fotos/categorias/peor.svg",
  "Putero": "fotos/categorias/putero.svg",
  "Fomero": "fotos/categorias/fomero.svg",
  "Funado": "fotos/categorias/funado.svg",
  "Dúo o trío": "fotos/categorias/duo.svg",
  "Mote": "fotos/categorias/mote.svg",
  "Cuñao": "fotos/categorias/cunao.svg",
  "Cocinillas": "fotos/categorias/cocinillas.svg"
};


/* ============================================
   VOTACIÓN FINAL — 3 LOTES x 10 CATEGORÍAS
   (igual que las nominaciones)
============================================ */

/**
 * Aquí defines los FINALISTAS de cada categoría.
 * Por ahora las dejo vacías para que tú pongas los 4 nominados finales
 * de cada una (nombre + foto).
 *
 * Ejemplo de una categoría:
 *
 * "Viajero/a del año": [
 *   { nombre: "Finalista 1", foto: "fotos/finalistas/viajero1.jpeg" },
 *   { nombre: "Finalista 2", foto: "fotos/finalistas/viajero2.jpeg" },
 *   { nombre: "Finalista 3", foto: "fotos/finalistas/viajero3.jpeg" },
 *   { nombre: "Finalista 4", foto: "fotos/finalistas/viajero4.jpeg" }
 * ],
 */

// Las 10 personas, como opciones para votar
const PERSONAS = Object.entries(loginMap).map(([nombre, info]) => ({
  nombre,
  foto: `fotos/participantes/${nombre.toLowerCase()}.jpg`,
  cara: info.avatar
}));

const CATEGORIAS_VOTACION = {
  // En estas se puede votar a cualquiera de los 10
  "MVP Laponia": PERSONAS,
  "MVP Budaviena": PERSONAS,
  "MVP Zadar": PERSONAS,
  "MVP Pisa-Florencia": PERSONAS,
  "Mamá o papá del grupo": PERSONAS,
  "Gracioso": PERSONAS,
  "Borrachi": PERSONAS,
  "Fiestero": PERSONAS,
  "Frito": PERSONAS,
  "Putero": PERSONAS,
  "Fomero": PERSONAS,
  "Funado": PERSONAS,
  "Cuñao": PERSONAS,
  "Cocinillas": PERSONAS,

  // Solo texto: salen como bocadillos
  "Palabra": [
    { nombre: "Bacon queso" },
    { nombre: "Fritos" },
    { nombre: "Hijaputez" },
    { nombre: "El goat" },
    { nombre: "Aurilla" },
    { nombre: "Krusty Bomb" },
    { nombre: "María del MAAAR" },
    { nombre: "Nubes con macarrones" },
    { nombre: "Justho" },
    { nombre: "Moo" },
    { nombre: "Ma g" }
  ],
  "Frase": [
    { nombre: "Esto es legal" },
    { nombre: "No dais tono" },
    { nombre: "Policía de la diversión" },
    { nombre: "Puto Melchor y Puto Nil Ojeda" },
    { nombre: "Parezco un feriante" },
    { nombre: "Este tío se cree que va en un autobús de boda" },
    { nombre: "Mejor físico" },
    { nombre: "Airfryer de 1 nugget" },
    { nombre: "Volvemos de la fiesta en el arca de Noé" },
    { nombre: "Esto ya roza el bullying" },
    { nombre: "Qué pringados sois" },
    { nombre: "Se acabó el cashondeo" },
    { nombre: "Hoy la liamos petarda" },
    { nombre: "Hoy se cena en vaso" },
    { nombre: "Hay que aprovechar que ahora no nos ven nuestros padres" },
    { nombre: "No miréis tanto, que la belleza no se pega" }
  ],

  // Con foto: salen en grande. "forma" es ancho / alto de la foto
  "Foto": [
    { nombre: "Los Muertara", foto: "fotos/opciones/foto-1.jpg", forma: 1.320 },
    { nombre: "Hermanos Cebolla", foto: "fotos/opciones/foto-2.jpg", forma: 0.851 },
    { nombre: "Foto de 45 pavos", foto: "fotos/opciones/foto-3.jpg", forma: 1.522 },
    { nombre: "El enemigo invisible", foto: "fotos/opciones/foto-4.jpg", forma: 1.306 },
    { nombre: "Isidro el monje", foto: "fotos/opciones/foto-5.jpg", forma: 1.349 },
    { nombre: "Sobi qui sobi", foto: "fotos/opciones/foto-6.jpg", forma: 1.347 },
    { nombre: "Hitlermara", foto: "fotos/opciones/foto-7.jpg", forma: 0.952 },
    { nombre: "Charcada histórica", foto: "fotos/opciones/foto-8.jpg", forma: 1.345 },
    { nombre: "Pareja sexy", foto: "fotos/opciones/foto-9.jpg", forma: 1.350 },
    { nombre: "Graduación + Mario gitano", foto: "fotos/opciones/foto-10.jpg", forma: 0.931 },
    { nombre: "La abuela Isidro", foto: "fotos/opciones/foto-abuela.jpg", forma: 0.597 }
  ],

  "Fail del año": [
    { nombre: "Complejo árabe en Pisa", foto: "fotos/opciones/fail-1.jpg", forma: 1.334 },
    { nombre: "La patada voladora", foto: "fotos/opciones/fail-2.jpg", forma: 1.503 },
    { nombre: "Liada en Zadar", foto: "fotos/opciones/fail-3.jpg", forma: 0.902 },
    { nombre: "El coche atascado", foto: "fotos/opciones/fail-4.jpg", forma: 1.328 },
    { nombre: "Aimara se tira como una drogata", foto: "fotos/opciones/fail-5.jpg", forma: 1.332 },
    { nombre: "Ruth y Lucas se estampan", foto: "fotos/opciones/fail-6.jpg", forma: 1.340 },
    { nombre: "Las fontaneras", foto: "fotos/opciones/fail-7.jpg", forma: 1.334 },
    { nombre: "Lucas y Manu y la obsesión de las multas", foto: "fotos/opciones/fail-8.jpg", forma: 1.498 },
    { nombre: "Pérdida del bus a Venecia", foto: "fotos/opciones/fail-9.jpg", forma: 1.837 },
    { nombre: "Gitanos cazados en público", foto: "fotos/opciones/fail-10.jpg", forma: 1.842 }
  ],

  "Mejor momento del año": [
    { nombre: "Las motos de nieve", foto: "fotos/opciones/mejor-1.jpg", forma: 1.365 },
    { nombre: "Barco Zadar", foto: "fotos/opciones/mejor-2.jpg", forma: 1.358 },
    { nombre: "Elección de habitaciones Laponia", foto: "fotos/opciones/mejor-3.jpg", forma: 1.525 },
    { nombre: "Juego de Budapest", foto: "fotos/opciones/mejor-4.jpg", forma: 1.331 },
    { nombre: "Broma a Piangis", foto: "fotos/opciones/mejor-5.jpg", forma: 1.807 },
    { nombre: "Amigo invisible", foto: "fotos/opciones/mejor-6.jpg", forma: 1.339 },
    { nombre: "Van en Eslovenia", foto: "fotos/opciones/mejor-7.jpg", forma: 1.349 },
    { nombre: "Isidro apareándose con un reno", foto: "fotos/opciones/mejor-8.jpg", forma: 1.516 },
    { nombre: "Previas en Piangi", foto: "fotos/opciones/mejor-9.jpg", forma: 1.882 }
  ],

  "Peor momento del año": [
    { nombre: "Esquís destructivos", foto: "fotos/opciones/peor-1.jpg", forma: 1.332 },
    { nombre: "Puta torre de mierda en Florencia", foto: "fotos/opciones/peor-2.jpg", forma: 1.874 },
    { nombre: "Los catalanes en Milenium", foto: "fotos/opciones/peor-3.jpg", forma: 1.832 },
    { nombre: "Mortara borrachos", foto: "fotos/opciones/peor-4.jpg", forma: 2.459 },
    { nombre: "Orquesta de Viena", foto: "fotos/opciones/peor-5.jpg", forma: 1.339 },
    { nombre: "Tacaña free tour Viena", foto: "fotos/opciones/peor-6.jpg", forma: 1.549 },
    { nombre: "Nacimiento de Sobi", foto: "fotos/opciones/peor-7.jpg", forma: 1.831 },
    { nombre: "Durmiendo en un coche a -1000 grados", foto: "fotos/opciones/peor-8.jpg", forma: 1.822 },
    { nombre: "Manu y Asier puestísimos", foto: "fotos/opciones/peor-9.jpg", forma: 1.814 },
    { nombre: "La broma de mierda de las Bichotas", foto: "fotos/opciones/peor-10.jpg", forma: 1.819 }
  ],

  "Dúo o trío": [
    { nombre: "Bichotas", foto: "fotos/opciones/duo-1.jpg", forma: 1.359 },
    { nombre: "Abejas reinas", foto: "fotos/opciones/duo-2.jpg", forma: 0.784 },
    { nombre: "Abejas obreras", foto: "fotos/opciones/duo-3.jpg", forma: 1.324 },
    { nombre: "Osos perezosos", foto: "fotos/opciones/duo-4.jpg", forma: 0.680 },
    { nombre: "Bichotes", foto: "fotos/opciones/duo-5.jpg", forma: 1.415 },
    { nombre: "Puntúen físico", foto: "fotos/opciones/duo-6.jpg", forma: 0.794 },
    { nombre: "Hermanos Panchos", foto: "fotos/opciones/duo-7.jpg", forma: 1.223 },
    { nombre: "Los risitas", foto: "fotos/opciones/duo-8.jpg", forma: 0.749 }
  ],

  "Mote": [
    { nombre: "Bichota", foto: "fotos/opciones/mote-1.jpg", forma: 0.917 },
    { nombre: "Coyote", foto: "fotos/opciones/mote-2.jpg", forma: 0.918 },
    { nombre: "Panchita", foto: "fotos/opciones/mote-panchita.jpg", forma: 0.635 },
    { nombre: "Niño cebolla", foto: "fotos/opciones/mote-4.jpg", forma: 0.909 },
    { nombre: "Chavelita", foto: "fotos/opciones/mote-chavelita.jpg", forma: 0.697 },
    { nombre: "Un poco de Pepe", foto: "fotos/opciones/mote-6.jpg", forma: 0.772 },
    { nombre: "Boniato boy", foto: "fotos/opciones/mote-7.jpg", forma: 0.640 },
    { nombre: "Peludo", foto: "fotos/opciones/mote-8.jpg", forma: 0.901 },
    { nombre: "Carlota Cacota", foto: "fotos/opciones/mote-9.jpg", forma: 0.910 },
    { nombre: "César boy", foto: "fotos/opciones/mote-10.jpg", forma: 0.921 }
  ],

  // "poster" es la portada; el boton de play lo abre en grande y con sonido
  "Vídeo": [
    { nombre: "Locos en Zadar", video: "videos/votar/1.mp4", poster: "videos/votar/1.jpg", forma: 1.778 },
    { nombre: "Noche dura en Morrison's", video: "videos/votar/2.mp4", poster: "videos/votar/2.jpg", forma: 0.562 },
    { nombre: "El corro de Papá Noel", video: "videos/votar/3.mp4", poster: "videos/votar/3.jpg", forma: 1.761 },
    { nombre: "La caída esquiando", video: "videos/votar/4.mp4", poster: "videos/votar/4.jpg", forma: 0.562 },
    { nombre: "Bianca se enfada", video: "videos/votar/8.mp4", poster: "videos/votar/8.jpg", forma: 0.562 },
    { nombre: "Los piojos y Sherlock Holmes", video: "videos/votar/6.mp4", poster: "videos/votar/6.jpg", forma: 0.558 },
    { nombre: "A las 3 cierran la barra a las 3", video: "videos/votar/7.mp4", poster: "videos/votar/7.jpg", forma: 0.562 },
    { nombre: "Guerra de limones", video: "videos/votar/9.mp4", poster: "videos/votar/9.jpg", forma: 1.793 },
    { nombre: "Jodiendo a la pizzería", video: "videos/votar/10.mp4", poster: "videos/votar/10.jpg", forma: 1.78 },
    { nombre: "Aimara contra el Dott", video: "videos/votar/11.mp4", poster: "videos/votar/11.jpg", forma: 0.562 }
  ]

};


/* ============================
   LOTES PARA LA VOTACIÓN FINAL
   (mismas 3x10 categorías que las nominaciones)
============================ */

const LOTE_VOTACION_1 = [];

const LOTE_VOTACION_2 = [];

// Todas a la vez, en el mismo orden que en la sección Categorías
const LOTE_VOTACION_3 = Object.keys(categoryImages).filter(cat => CATEGORIAS_VOTACION[cat]);


const LOTES_VOTACION = [LOTE_VOTACION_1, LOTE_VOTACION_2, LOTE_VOTACION_3];

// 👇 Lote activo de la VOTACIÓN FINAL (1, 2 o 3)
// Cambias este número cuando quieras pasar de lote.
const LOTE_VOTACION_ACTIVO = 3;

// Devuelve el lote actual de la votación final
function getLoteVotacionActual() {
  return LOTE_VOTACION_ACTIVO;
}

/* ============================================
   GENERADOR DE TARJETAS DE VOTACIÓN (POR LOTE)
============================================ */

const votacionWrapper = document.getElementById("votacionWrapper");
const votosSeleccionados = {}; // {categoria: [nombre, nombre, nombre]}

// El voto de una categoría, solo si ya están elegidos todos: "Pol · Isa · Manu"
function votoCompleto(categoria) {
  const elegidos = votosSeleccionados[categoria] || [];
  return elegidos.length === VOTOS_POR_CATEGORIA ? unirVotos(elegidos) : "";
}

// cerrados = { categoria: voto } ya enviados: se ven, pero no se pueden cambiar
function pintarVotacion(cerrados = {}) {
  if (!votacionWrapper) return;

  // Limpiar selección anterior
  for (const cat in votosSeleccionados) {
    delete votosSeleccionados[cat];
  }

  votacionWrapper.innerHTML = "";

  const loteActual = getLoteVotacionActual();
  const indice = loteActual - 1;
  const categoriasDelLote = LOTES_VOTACION[indice] || [];

  categoriasDelLote.forEach((categoria) => {
    const nominados = CATEGORIAS_VOTACION[categoria];

    // Si esta categoría aún no tiene finalistas definidos, la saltamos
    if (!Array.isArray(nominados) || nominados.length === 0) return;

    const votoCerrado = cerrados[categoria];

    // ===== OPCIONES =====
    const grid = document.createElement("div");
    grid.className = "grid-nominados";
    grid.classList.toggle("personas", nominados === PERSONAS);
    grid.classList.toggle("fotos", nominados !== PERSONAS && nominados.some(n => n.foto || n.video));
    const suma = nominados.reduce((t, n) => t + (n.forma || 1), 0);
    grid.style.setProperty("--suma", suma);
    grid.classList.toggle("muchas", nominados.length > 8 || suma > 9);
    grid.classList.toggle("frases", nominados.every(n => !n.foto && !n.video));
    grid.classList.toggle("largas", nominados.length > 12 && nominados.every(n => !n.foto && !n.video));
    grid.classList.toggle("cerrada", Boolean(votoCerrado));

    nominados.forEach((nom) => {
      const card = document.createElement("div");
      card.className = "nominado";
      card.dataset.nombre = nom.nombre;
      card.dataset.categoria = categoria;
      card.style.setProperty("--forma", nom.forma || 1);

      // --- Media (foto o vídeo) ---
      let mediaHTML = "";

      if (nom.video) {
        mediaHTML = `<picture><img src="${nom.poster}" alt=""></picture>`;
      } else if (nom.cara || nom.foto) {
        mediaHTML = `<picture><img src="${nom.cara || nom.foto}" alt=""></picture>`;
      }

      card.innerHTML = `
        ${mediaHTML}
        <span>${nom.nombre}</span>
      `;

      card.setAttribute("role", "button");
      if (votoCerrado) {
        card.setAttribute("aria-disabled", "true");
        card.classList.toggle("selected", separarVotos(votoCerrado).includes(nom.nombre));
      } else {
        card.tabIndex = 0;
      }

      // Botón de play: abre el vídeo en grande, no cuenta como voto
      if (nom.video) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "btn-play";
        btn.setAttribute("aria-label", `Ver el vídeo: ${nom.nombre}`);
        btn.innerHTML = `<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true"><path d="M7 4.5v15l13-7.5z"/></svg>Ver`;
        btn.addEventListener("click", e => {
          e.stopPropagation();
          openVideoLightbox({ src: nom.video, poster: nom.poster, autoPlay: true, title: nom.nombre });
        });
        btn.addEventListener("keydown", e => e.stopPropagation());
        card.querySelector("picture").after(btn);
      }
      // Lupa para ver la foto a pantalla completa
      if (!nom.video && !nom.cara && nom.foto) {
        const btnZoom = document.createElement("div");
        btnZoom.className = "btn-zoom";
        btnZoom.setAttribute("role", "button");
        btnZoom.setAttribute("aria-label", "Ver imagen en grande");
        btnZoom.title = "Ver imagen en grande";

        const svgNS = "http://www.w3.org/2000/svg";
        const svg = document.createElementNS(svgNS, "svg");
        svg.setAttribute("width", "18");
        svg.setAttribute("height", "18");
        svg.setAttribute("fill", "currentColor");
        svg.setAttribute("viewBox", "0 0 16 16");

        const path = document.createElementNS(svgNS, "path");
        path.setAttribute(
          "d",
          "M11.742 10.344a6.5 6.5 0 1 0-1.397 1.398h-.001l3.85 3.85a1 1 0 0 0 1.415-1.414l-3.85-3.85zm-5.242 1.656a5 5 0 1 1 0-10 5 5 0 0 1 0 10z"
        );

        svg.appendChild(path);
        btnZoom.appendChild(svg);

        btnZoom.addEventListener("click", (e) => {
          e.stopPropagation();
          openImageLightbox(nom.foto, nom.nombre);
        });

        card.querySelector("picture").appendChild(btnZoom);
      }

      // Activar controles de vídeo
      wireLightboxForVideos(card);

      // Tocar uno elegido lo quita; si ya están todos, uno nuevo entra por el primero.
      // Si el voto ya está enviado no se toca.
      card.addEventListener("click", () => {
        if (votoCerrado) return;
        const antes = votosSeleccionados[categoria] || [];
        const ahora = antes.includes(nom.nombre)
          ? antes.filter(n => n !== nom.nombre)
          : [...antes, nom.nombre].slice(-VOTOS_POR_CATEGORIA);
        votosSeleccionados[categoria] = ahora;
        grid.querySelectorAll(".nominado")
          .forEach(c => c.classList.toggle("selected", ahora.includes(c.dataset.nombre)));
        trasVotar(categoria);
      });

      grid.appendChild(card);
    });

    votacionWrapper.append(crearPaso(categoria, categoryImages[categoria] || DEFAULT_PLACA, grid, votoCerrado));
  });

  // Las pantallas y la papeleta se llevan en votar.js
  montarPasos({
    wrapper: votacionWrapper,
    categorias: categoriasActivas(),
    cerrados,
    voto: categoria => cerrados[categoria] || votoCompleto(categoria),
    elegidos: categoria => (votosSeleccionados[categoria] || []).length,
    imagen: categoria => categoryImages[categoria] || DEFAULT_PLACA,
    foto: (categoria, nombre) => {
      const opcion = CATEGORIAS_VOTACION[categoria].find(o => o.nombre === nombre);
      return opcion?.cara || opcion?.foto || opcion?.poster || "";
    }
  });
}
// Pintamos al cargar
pintarVotacion();


/* ============================================
   ENVIAR LOS VOTOS
============================================ */

document.getElementById("enviarVotacion").addEventListener("click", async () => {
  const usuario = localStorage.getItem("usuarioLogueado");
  if (!usuario) {
    alert("Debes iniciar sesión para votar.");
    mostrarSeccion("login");
    return;
  }

  const btn = document.getElementById("enviarVotacion");
  if (btn.disabled) return;
  btn.disabled = true;   // evita enviar dos veces
  btn.textContent = "Enviando…";

  try {
    // Se mira otra vez qué tiene ya cerrado, por si ha votado desde otro móvil
    const cerrados = await votosCerrados(usuario);
    const abiertas = categoriasActivas().filter(cat => !cerrados[cat]);
    const pendientes = abiertas.filter(cat => !votoCompleto(cat));

    if (pendientes.length) {
      alert(`En cada categoría se vota a ${enLetras(VOTOS_POR_CATEGORIA)}. Te falta en: ${pendientes.join(", ")}`);
      irAPaso(pendientes[0]);
      return;
    }
    if (!abiertas.length) return;
    if (!confirm("¿Enviar tus votos? Después ya no se pueden cambiar.")) return;

    await guardarVotos(usuario, abiertas.map(categoria => ({ categoria, voto: votoCompleto(categoria) })));
    alert("Tus votos están enviados y cerrados.");
  } catch (err) {
    console.error(err);
    alert("No se han podido guardar los votos. Prueba otra vez.");
  } finally {
    btn.disabled = false;
    await actualizarEstadoBotonVotacion();
  }
});


/* ============================================
   GUARDAR Y LEER VOTOS
   Con URL_HOJA van a la hoja de Google. Sin ella, se quedan en este navegador (modo prueba).
============================================ */
const CLAVE_PRUEBA = "votosDePrueba";

function categoriasActivas() {
  return (LOTES_VOTACION[getLoteVotacionActual() - 1] || [])
    .filter(cat => Array.isArray(CATEGORIAS_VOTACION[cat]) && CATEGORIAS_VOTACION[cat].length > 0);
}

// Todos los votos (solo administradores), o solo los de una persona
async function leerVotos(usuario) {
  if (URL_HOJA) return pedirALaHoja(usuario ? "misVotos" : "resultados");
  const guardados = JSON.parse(localStorage.getItem(CLAVE_PRUEBA) || "[]");
  return guardados.filter(v => !usuario || v.usuario === usuario);
}

// La hoja no deja cambiar una categoría que esa persona ya haya votado
async function guardarVotos(usuario, votos) {
  if (URL_HOJA) return pedirALaHoja("votar", { votos });
  const nuevos = votos.map(v => ({ usuario, ...v, ts: Date.now() }));
  localStorage.setItem(CLAVE_PRUEBA, JSON.stringify([...await leerVotos(), ...nuevos]));
}

async function votosCerrados(usuario) {
  return Object.fromEntries((await leerVotos(usuario)).map(v => [v.categoria, v.voto]));
}

/* ============================================
   LIGHTBOX DE VÍDEO (ABRIR)
============================================ */

function openVideoLightbox(arg1, title = "") {
  const modal = document.getElementById("videoLightbox");
  const video = document.getElementById("lightboxVideo");
  if (!modal || !video) return;

  let src, poster, startAt = 0, autoPlay = false;

  if (typeof arg1 === "object" && arg1) {
    src      = arg1.src;
    poster   = arg1.poster || null;
    startAt  = Number(arg1.startAt || 0);
    autoPlay = !!arg1.autoPlay;
    title    = arg1.title || title || "";
  } else {
    src = arg1;
  }

  if (!src) return;

  try { video.pause(); } catch {}

  video.removeAttribute("src");
  if (poster) video.setAttribute("poster", poster);
  else video.removeAttribute("poster");

  video.src = src;
  video.load();

  modal.hidden = false;
  document.body.style.overflow = "hidden";
  if (title) video.setAttribute("aria-label", title);

  if (startAt > 0) {
    const onMeta = () => {
      video.currentTime = Math.min(startAt, video.duration || startAt);
      if (autoPlay) video.play().catch(() => {});
      video.removeEventListener("loadedmetadata", onMeta);
    };
    video.addEventListener("loadedmetadata", onMeta);
  } else if (autoPlay) {
    video.play().catch(() => {});
  }
}



/* ============================================
   LIGHTBOX DE VÍDEO (CERRAR)
============================================ */

function closeVideoLightbox() {
  const modal = document.getElementById("videoLightbox");
  const video = document.getElementById("lightboxVideo");
  if (!modal || !video) return;

  try { video.pause(); } catch {}

  video.removeAttribute("src");
  video.removeAttribute("poster");
  video.load();

  modal.hidden = true;
  document.body.style.overflow = "";
}



/* ============================================
   LISTENERS DEL LIGHTBOX (X / ESC / CLIC FUERA)
============================================ */

(() => {
  const modal = document.getElementById("videoLightbox");
  if (!modal || modal.dataset.bound) return;
  modal.dataset.bound = "1";

  modal.addEventListener("click", e => {
    if (e.target.id === "videoLightbox") closeVideoLightbox();
  });

  modal.querySelector(".video-modal__inner")
    ?.addEventListener("click", e => e.stopPropagation());

  modal.querySelector(".video-modal__close")
    ?.addEventListener("click", closeVideoLightbox);

  document.addEventListener("keydown", e => {
    if (e.key === "Escape" && !modal.hidden) closeVideoLightbox();
  });
})();
/* =======================================================
   LIGHTBOX GLOBAL — DELEGACIÓN PARA data-video-src
======================================================= */

document.addEventListener("click", (e) => {
  const trigger = e.target.closest("[data-video-src]");
  if (!trigger) return;

  e.preventDefault();

  const src   = trigger.getAttribute("data-video-src");
  const title = trigger.getAttribute("aria-label") || trigger.getAttribute("title") || "";

  if (src) openVideoLightbox(src, title);
});


/* =======================================================
   ACTIVADOR DE LIGHTBOX PARA VIDEOS EN TARJETAS
======================================================= */

function wireLightboxForVideos(scope = document) {
  // 1) Configuración de vídeos pequeños
  scope.querySelectorAll(".grid-nominados .nominado video").forEach((v) => {
    v.controls = true;
    v.muted = true;
    v.playsInline = true;
    v.setAttribute("playsinline", "");
    v.setAttribute("webkit-playsinline", "");
    v.setAttribute("preload", "metadata");

    v.addEventListener("play", () => {
      v.muted = false;
    });
  });

  // 2) Añadir botón “Expandir vídeo”
  scope.querySelectorAll(".grid-nominados .nominado").forEach((card) => {
    const v = card.querySelector("video");
    if (!v) return;
    if (card.querySelector(".btn-expand")) return;

    const btn = document.createElement("div");
    btn.className = "btn-expand";
    btn.setAttribute("role", "button");
    btn.setAttribute("tabindex", "0");
    btn.title = "Ver en grande";
    btn.setAttribute("aria-label", "Ver en grande");

    // ICONO lupa
    const svgNS = "http://www.w3.org/2000/svg";
    const svg   = document.createElementNS(svgNS, "svg");
    svg.setAttribute("width", "18");
    svg.setAttribute("height", "18");
    svg.setAttribute("fill", "currentColor");
    svg.setAttribute("viewBox", "0 0 16 16");

    const path = document.createElementNS(svgNS, "path");
    path.setAttribute(
      "d",
      "M11.742 10.344a6.5 6.5 0 1 0-1.397 1.398h-.001l3.85 3.85a1 1 0 0 0 1.415-1.414l-3.85-3.85zm-5.242 1.656a5 5 0 1 1 0-10 5 5 0 0 1 0 10z"
    );

    svg.appendChild(path);
    btn.appendChild(svg);

    // Abrir lightbox de vídeo
    btn.addEventListener("click", (e) => {
      e.stopPropagation();

      const wasPlaying = !v.paused && !v.ended;
      const t       = v.currentTime || 0;
      const src     = v.currentSrc || v.src;
      const poster  = v.getAttribute("poster");

      try { v.pause(); } catch {}

      openVideoLightbox({
        src,
        poster,
        startAt: t,
        autoPlay: true,
        sourceEl: v,
        wasPlaying
      });
    });

    card.appendChild(btn);
  });
}


/* =======================================================
   LIGHTBOX DE IMAGEN (Abrir + Cerrar)
======================================================= */

function openImageLightbox(src, alt = "") {
  const modal = document.getElementById("imageLightbox");
  const img   = document.getElementById("lightboxImage");
  if (!modal || !img) return;

  img.src = src;
  img.alt = alt;

  modal.hidden = false;
  document.body.style.overflow = "hidden";
}

function closeImageLightbox() {
  const modal = document.getElementById("imageLightbox");
  const img   = document.getElementById("lightboxImage");
  if (!modal || !img) return;

  img.removeAttribute("src");
  modal.hidden = true;
  document.body.style.overflow = "";
}


/* =======================================================
   LISTENERS: cerrar por fondo, X, ESC
======================================================= */

(() => {
  const modal = document.getElementById("imageLightbox");
  if (!modal) return;

  modal.addEventListener("click", (e) => {
    if (e.target.id === "imageLightbox") closeImageLightbox();
  });

  const btn = modal.querySelector(".image-modal__close");
  if (btn) btn.addEventListener("click", closeImageLightbox);

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !modal.hidden) closeImageLightbox();
  });
})();
/* ============================================================
   ESTADO DE LA VOTACIÓN: cierra lo que ya está enviado
============================================================ */
let _votacionPintada = "";

async function actualizarEstadoBotonVotacion() {
  const btn = document.getElementById('enviarVotacion');
  if (!btn) return;

  const usuario = localStorage.getItem('usuarioLogueado');
  if (!usuario) {
    btn.disabled = true;
    btn.textContent = "Inicia sesión para votar";
    return;
  }

  if (URL_HOJA) {
    btn.disabled = true;
    btn.textContent = "Comprobando tus votos…";
  }
  let cerrados;
  try {
    cerrados = await votosCerrados(usuario);
  } catch (err) {
    console.error(err);
    btn.disabled = true;
    btn.textContent = "Sin conexión. Recarga la página";
    return;
  }
  if (localStorage.getItem("usuarioLogueado") !== usuario) return;   // ha salido mientras tanto

  // Solo se repinta si cambia la persona o sus votos, para no perder lo que esté marcando
  const estado = JSON.stringify([usuario, cerrados]);
  const reciente = _votacionPintada === "" && Object.keys(cerrados).length === 0;
  if (estado !== _votacionPintada) {
    if (!reciente) pintarVotacion(cerrados);
    _votacionPintada = estado;
  }

  const todo = categoriasActivas().every(cat => cerrados[cat]);
  btn.disabled = todo;
  btn.textContent = todo ? "Votación cerrada" : "Enviar votación";
}
window.actualizarEstadoBotonVotacion = actualizarEstadoBotonVotacion;



/* ============================================================
   RESULTADOS – ADMIN
============================================================ */
let _cargandoResultados = false;

async function cargarResultados() {
  const contenedor = document.getElementById("tabla-resultados");
  if (_cargandoResultados || !esAdmin()) return;

  // El recuento y el dibujo están en resultados.js
  prepararResultados({ loginMap, categoryImages, CATEGORIAS_VOTACION, DEFAULT_PLACA });
  document.getElementById("resultados-acciones").hidden = !URL_HOJA;

  if (!URL_HOJA) {
    const ejemplo = el("button", "btn gold", "Ver un ejemplo con votos inventados");
    ejemplo.type = "button";
    ejemplo.addEventListener("click", () => {
      pintarResultados(votosDeEjemplo(), contenedor);
      contenedor.prepend(el("p", "res-aviso", "Esto es un ejemplo: los votos son inventados."));
    });
    const vaciar = el("button", "btn", "Borrar los votos de prueba");
    vaciar.type = "button";
    vaciar.addEventListener("click", async () => {
      if (!confirm("¿Borrar los votos de prueba de este navegador?")) return;
      localStorage.removeItem(CLAVE_PRUEBA);
      await actualizarEstadoBotonVotacion();
      cargarResultados();
    });
    pintarResultados(await leerVotos(), contenedor);
    contenedor.prepend(el("div", "res-pendiente", [
      el("p", "", "Modo prueba: falta conectar la hoja de Google, así que aquí solo salen los votos hechos en este navegador."),
      el("div", "res-botones", [ejemplo, vaciar])
    ]));
    return;
  }

  _cargandoResultados = true;
  contenedor.replaceChildren(el("p", "", "Cargando resultados…"));
  try {
    pintarResultados(await leerVotos(), contenedor);
  } catch (error) {
    console.error("Error cargando resultados:", error);
    contenedor.replaceChildren(el("p", "vacio", "No se han podido cargar los votos. Mira la conexión y pulsa Actualizar."));
  } finally {
    _cargandoResultados = false;
  }
}

window.cargarResultados = cargarResultados;
document.getElementById("actualizarResultados").addEventListener("click", cargarResultados);



// ===============================
// Modal de categorías
// ===============================
const modalCategoria = document.getElementById("modalCategoria");
const modalImgCat = document.getElementById("modalImagenCategoria");
const modalDescCat = document.getElementById("modalDescripcionCategoria");
const cerrarCat = modalCategoria.querySelector(".cerrar");

document.querySelectorAll(".categoria").forEach(cat => {
  cat.addEventListener("click", () => {
    modalImgCat.src = cat.querySelector("img").src;
    modalDescCat.textContent = cat.dataset.descripcion;
    modalCategoria.style.display = "block";
  });
});

cerrarCat.addEventListener("click", () => {
  modalCategoria.style.display = "none";
});

window.addEventListener("click", (e) => {
  if (e.target === modalCategoria) {
    modalCategoria.style.display = "none";
  }
});
// ===============================
// DESCRIPCIONES DE PARTICIPANTES
// ===============================
const descripciones = {
  "Pol": "Catalán, borracho y putero extremo, y no siempre en ese orden. Sale de casa a por una cerveza y vuelve con tres números de teléfono y ningún recuerdo. Liga en catalán, en castellano, en italiano y por señas. Si en la discoteca lo pierdes de vista, no lo busques: está en la barra, prometiéndole amor eterno a una tía que ha conocido hace cuatro minutos.",
  "Asier": "El niño cebolla: tiene más capas que nadie, y todas huelen a tacoburger. Bebe como un animal y come como dos. Su noche perfecta empieza con un cubata, sigue con otros seis y acaba a las cinco de la mañana abrazado a una tacoburger como si fuera el amor de su vida. Si lloras a su lado no es de pena, es por la cebolla.",
  "Manu": "También llamado el niño sauna. Abre la boca y nadie está a salvo: suelta unas barbaridades que hacen callar a la mesa entera, y cuando crees que ya ha terminado, viene la siguiente. Los demás tienen un buen día; él lleva un prime interminable. Dicen que susurra a las saunas, y que las saunas le piden que pare.",
  "Isa": "Isabel, alias la Chavelita. La capitana del barco: manda, organiza y nos riñe a todos, siempre, hayamos hecho algo o no. Tiene una mirada que te quita la borrachera de golpe. Nos quiere mucho, pero nos quiere matar más. Por fuera, un arbolito de Navidad; por dentro, el pinche árbol de las tinieblas.",
  "Aimara": "La más frita del mundo, y mira que tiene competencia. Siempre nos metemos con ella, y siempre lo acabamos pagando, porque reparte patadas voladoras sin avisar y mete unas hostias como panes. Contra un patinete Dott pierde; contra cualquiera de nosotros, no ha perdido nunca. Acércate con cariño y con casco.",
  "Burdallo": "Mario, nuestro papá. Nos guía, nos cuida y nos cuenta para que no falte nadie, aunque a partir de la quinta copa siempre le salimos el doble. Bebe como un padre en Nochebuena: con la camisa por fuera, abrazando a todo el mundo y repitiendo que la última y nos vamos. Nunca es la última. Maldito Burdichato, qué haríamos sin ti.",
  "Lucas": "Dos copas y ya va borrachísimo; tres, y ya es tu mejor amigo, tu primo y tu abogado. Siempre se pasa de confianza, y si no, que se lo pregunten a Ruth y al patinete. Frenos no tiene, ni él ni el patinete. Las multas le tienen miedo, los bordillos le tienen respeto y las aceras de media Europa ya lo conocen por su nombre.",
  "Carlota": "Carlota Cacota. Se ríe antes del chiste, durante el chiste y media hora después, cuando ya nadie se acuerda del chiste. Es la más bromista del grupo, y si tu cama está rara, tu ropa no aparece o hay algo congelado en la ventana, ha sido ella. La delata la carcajada: JAJAJAJAJAJA. Qué gilipollas es, y qué aburridos seríamos sin ella.",
  "Isidro": "El puto niño boniato. Como buen tubérculo, crece a oscuras, encerrado en su cuarto y sin ver la luz del sol. ¿Qué hace ahí dentro tantas horas? Preferimos no preguntar, pero tiene el brazo derecho el doble de fuerte que el izquierdo. P. D.: le faltan unos calzoncillos. Si los ves, no los toques y avisa.",
  "Pepe": "Está hasta la polla de todos, y se le nota. No sale de su casa el cabrón: lo hemos invitado a doscientos planes y ha ido a tres, uno de ellos por error. Eso sí, para grabarse un TikTok con Jimmy siempre tiene tiempo, luz y coreografía. Si quieres verlo, no lo llames: síguelo y dale a me gusta."
};


// ===============================
// MODAL DE PARTICIPANTES
// ===============================
const modal = document.getElementById("modalParticipante");
const modalImg = document.getElementById("modalImagen");
const modalDescripcion = document.getElementById("modalDescripcion");
const spanCerrar = document.querySelector(".cerrar");

// Abrir modal al pulsar un participante
document.querySelectorAll(".participante").forEach(part => {
  part.addEventListener("click", () => {
    const img = part.querySelector("img");
    const nombre = part.querySelector("h3").innerText.trim();

    modalImg.src = img.src;
    modalDescripcion.innerText = descripciones[nombre] || "Sin descripción disponible.";
    modal.style.display = "block";
  });
});

// Cerrar modal con la X
spanCerrar.onclick = () => modal.style.display = "none";

// Cerrar haciendo clic fuera del modal
window.onclick = e => {
  if (e.target === modal) modal.style.display = "none";
};      
