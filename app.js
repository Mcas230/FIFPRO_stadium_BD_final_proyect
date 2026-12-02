const pageInfo = {
  dashboard: ["Panel general", "Resumen de la actividad y el estado actual del estadio."],
  matches: ["Partidos", "Consulta y administra los encuentros programados y disputados."],
  teams: ["Equipos", "Directorio de equipos participantes."],
  players: ["Jugadores", "Consulta de jugadores asociados a cada equipo."],
  tournaments: ["Torneos", "Competiciones y sus respectivas ediciones."],
  stadium: ["Instalaciones", "Administración de tribunas, sectores y localidades."],
  tickets: ["Entradas", "Registro y seguimiento de entradas por partido."],
  attendees: ["Asistentes", "Información de las personas asociadas a las entradas."]
};
const navItems = [...document.querySelectorAll(".nav-item")];
const title = document.getElementById("pageTitle");
const description = document.getElementById("pageDescription");
const breadcrumb = document.getElementById("breadcrumbCurrent");
const primaryAction = document.getElementById("primaryAction");
const modalBackdrop = document.getElementById("modalBackdrop");
const toast = document.getElementById("toast");

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => toast.classList.remove("show"), 2600);
}
function navigate(page) {
  const info = pageInfo[page] || pageInfo.dashboard;
  navItems.forEach(item => item.classList.toggle("active", item.dataset.page === page));
  title.innerHTML = `${info[0]}<span>.</span>`;
  description.textContent = info[1];
  breadcrumb.textContent = info[0];
  primaryAction.innerHTML = page === "matches" ? "<span>＋</span> Programar partido" : "<span>＋</span> Nueva acción";
  primaryAction.dataset.page = page;
  if (page !== "dashboard") {
    showToast(`Vista «${info[0]}» seleccionada. El contenido se implementará en la siguiente etapa.`);
  }
  document.getElementById("sidebar").classList.remove("open");
}
navItems.forEach(item => item.addEventListener("click", () => navigate(item.dataset.page)));
document.querySelectorAll("[data-goto]").forEach(button => button.addEventListener("click", () => navigate(button.dataset.goto)));
primaryAction.addEventListener("click", () => {
  if (primaryAction.dataset.page === "matches" || primaryAction.dataset.page === "dashboard") openModal();
  else showToast("Esta acción estará disponible cuando definamos el alcance del módulo.");
});

function openModal() { modalBackdrop.classList.add("open"); }
function closeModal() { modalBackdrop.classList.remove("open"); }
document.getElementById("closeModal").addEventListener("click", closeModal);
document.getElementById("cancelModal").addEventListener("click", closeModal);
modalBackdrop.addEventListener("click", event => { if (event.target === modalBackdrop) closeModal(); });
document.addEventListener("keydown", event => { if (event.key === "Escape") closeModal(); });

document.getElementById("matchForm").addEventListener("submit", event => {
  event.preventDefault();
  const data = new FormData(event.currentTarget);
  const home = data.get("home").trim();
  const away = data.get("away").trim();
  const date = data.get("date");
  const time = data.get("time");
  const tournament = data.get("tournament").trim() || "Sin torneo";
  const dateLabel = date ? new Date(`${date}T12:00:00`).toLocaleDateString("es-CO", {day:"2-digit", month:"short"}) : "Fecha pendiente";
  const initials = name => name.split(/\s+/).map(part => part[0]).join("").slice(0,2).toUpperCase();
  const row = document.createElement("tr");
  const cell = document.createElement("td");
  const match = document.createElement("div");
  match.className = "match-cell";
  [[initials(home), "badge-blue"], [initials(away), "badge-red"]].forEach((team, index) => {
    const badge = document.createElement("span");
    badge.className = `team-badge ${team[1]}`;
    badge.textContent = team[0];
    match.appendChild(badge);
    const label = document.createElement("strong");
    label.textContent = index === 0 ? home : away;
    match.appendChild(label);
    if (index === 0) {
      const versus = document.createElement("span");
      versus.className = "versus";
      versus.textContent = "vs";
      match.appendChild(versus);
    }
  });
  cell.appendChild(match);
  const dateCell = document.createElement("td"); dateCell.textContent = `${dateLabel}, ${time}`;
  const tournamentCell = document.createElement("td"); tournamentCell.textContent = tournament;
  const statusCell = document.createElement("td");
  const status = document.createElement("span"); status.className = "status scheduled"; status.textContent = "Programado";
  statusCell.appendChild(status);
  row.append(cell, dateCell, tournamentCell, statusCell);
  document.getElementById("matchRows").prepend(row);
  closeModal();
  event.currentTarget.reset();
  showToast("Partido agregado a la maqueta. Los datos aún no se guardan en una base de datos.");
});

document.getElementById("mobileMenu").addEventListener("click", () => document.getElementById("sidebar").classList.toggle("open"));
document.getElementById("helpLink").addEventListener("click", event => { event.preventDefault(); showToast("La guía de usuario se añadirá más adelante."); });
document.getElementById("todayLabel").textContent = new Date().toLocaleDateString("es-CO", {weekday:"short", day:"numeric", month:"short", year:"numeric"});
