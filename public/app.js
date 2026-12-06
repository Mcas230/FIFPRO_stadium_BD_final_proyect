
// ==========================================
// CONFIGURACIÓN DE MÓDULOS
// ==========================================

const pageInfo = {
  dashboard: [
    "Panel general",
    "Resumen de la actividad y el estado actual de los estadios."
  ],
  matches: [
    "Partidos",
    "Consulta y administra los encuentros programados y disputados."
  ],
  teams: [
    "Equipos",
    "Directorio de equipos registrados en el sistema."
  ],
  players: [
    "Jugadores",
    "Consulta y administra los jugadores asociados a cada equipo."
  ],
  tournaments: [
    "Torneos",
    "Administración de competiciones y sus respectivas temporadas."
  ],
  stadiums: [
    "Estadios",
    "Consulta y administra los estadios registrados."
  ],
  facilities: [
    "Localidades",
    "Consulta y administra las localidades registradas en cada estadio."
  ]
};

// ==========================================
// REFERENCIAS A ELEMENTOS HTML
// ==========================================

const navItems = [...document.querySelectorAll(".nav-item")];

const title = document.getElementById("pageTitle");
const description = document.getElementById("pageDescription");
const breadcrumb = document.getElementById("breadcrumbCurrent");

const primaryAction = document.getElementById("primaryAction");

const modalBackdrop = document.getElementById("modalBackdrop");
const matchForm = document.getElementById("matchForm");

const toast = document.getElementById("toast");
const sidebar = document.getElementById("sidebar");

// ==========================================
// CONFIGURACIÓN DE API
// ==========================================

const API_URL = "/api";

// Función reutilizable para realizar peticiones HTTP.

async function apiRequest(endpoint, options = {}) {
  const response = await fetch(`${API_URL}${endpoint}`, {
    headers: {
      "Content-Type": "application/json",
      ...options.headers
    },
    ...options
  });

  let result;

  try {
    result = await response.json();
  } catch {
    throw new Error("El servidor devolvió una respuesta no válida.");
  }

  if (!response.ok) {
    throw new Error(
      result.message || "No se pudo completar la solicitud."
    );
  }

  return result;
}

// ==========================================
// NOTIFICACIONES
// ==========================================

function showToast(message) {
  if (!toast) return;

  toast.textContent = message;
  toast.classList.add("show");

  clearTimeout(showToast.timer);

  showToast.timer = setTimeout(() => {
    toast.classList.remove("show");
  }, 2600);
}

// ==========================================
// COMPROBACIÓN DE API
// ==========================================

async function checkApiConnection() {
  try {
    const result = await apiRequest("/health");

    console.log("API conectada:", result.message);
  } catch (error) {
    console.error("No se pudo conectar con la API:", error.message);
  }
}

// ==========================================
// NAVEGACIÓN
// ==========================================

function navigate(page) {
  const selectedPage = pageInfo[page] ? page : "dashboard";
  const info = pageInfo[selectedPage];

  navItems.forEach(item => {
    item.classList.toggle(
      "active",
      item.dataset.page === selectedPage
    );
  });

  title.innerHTML = `${info[0]}<span>.</span>`;
  description.textContent = info[1];
  breadcrumb.textContent = info[0];

  primaryAction.style.display =
    selectedPage === "dashboard" ? "none" : "inline-flex";

  primaryAction.innerHTML =
    selectedPage === "matches"
      ? "<span>＋</span> Programar partido"
      : "<span>＋</span> Nuevo registro";

  primaryAction.dataset.page = selectedPage;

  if (selectedPage !== "dashboard") {
    showToast(`Módulo «${info[0]}» seleccionado.`);
  }

  sidebar.classList.remove("open");
}

// Eventos del menú lateral.

navItems.forEach(item => {
  item.addEventListener("click", () => {
    navigate(item.dataset.page);
  });
});

// Navegación desde botones internos.

document.querySelectorAll("[data-goto]").forEach(button => {
  button.addEventListener("click", () => {
    navigate(button.dataset.goto);
  });
});

// ==========================================
// ACCIÓN PRINCIPAL
// ==========================================

primaryAction.addEventListener("click", () => {
  const page = primaryAction.dataset.page;

  if (page === "matches") {
    openModal();
    return;
  }

  showToast(
    `La creación de registros para «${pageInfo[page][0]}» estará disponible próximamente.`
  );
});

// ==========================================
// MODAL DE PARTIDOS
// ==========================================

function openModal() {
  modalBackdrop.classList.add("open");
}

function closeModal() {
  modalBackdrop.classList.remove("open");
}

document.getElementById("closeModal").addEventListener("click", closeModal);

document.getElementById("cancelModal").addEventListener("click", closeModal);

// Cerrar al pulsar fuera del modal.

modalBackdrop.addEventListener("click", event => {
  if (event.target === modalBackdrop) {
    closeModal();
  }
});

// Cerrar con Escape.

document.addEventListener("keydown", event => {
  if (event.key === "Escape") {
    closeModal();
  }
});

// ==========================================
// FORMULARIO DE PARTIDOS
// ==========================================

// Todavía no se insertan partidos.
// Primero conectaremos los equipos, torneos y estadios
// mediante sus identificadores de la base de datos.

matchForm.addEventListener("submit", event => {
  event.preventDefault();

  const data = new FormData(matchForm);

  const home = data.get("home").trim();
  const away = data.get("away").trim();

  if (home.toLowerCase() === away.toLowerCase()) {
    showToast(
      "El equipo local y visitante deben ser diferentes."
    );
    return;
  }

  showToast(
    "El registro de partidos estará disponible cuando conectemos el formulario con la API."
  );
});

// ==========================================
// MENÚ MÓVIL
// ==========================================

document.getElementById("mobileMenu").addEventListener("click", () => {
  sidebar.classList.toggle("open");
});

// ==========================================
// AYUDA
// ==========================================

document.getElementById("helpLink").addEventListener("click", event => {
  event.preventDefault();

  showToast(
    "La guía de usuario estará disponible próximamente."
  );
});

// ==========================================
// FECHA ACTUAL
// ==========================================

document.getElementById("todayLabel").textContent =
  new Date().toLocaleDateString("es-CO", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric"
  });

// ==========================================
// INICIALIZACIÓN
// ==========================================

navigate("dashboard");

checkApiConnection();
