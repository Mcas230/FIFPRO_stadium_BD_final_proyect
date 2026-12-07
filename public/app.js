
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

const modalTitle = document.getElementById("modalTitle");
const dynamicFormFields = document.getElementById("dynamicFormFields");
const saveRecordButton = document.getElementById("saveRecordButton");

let currentModule = null;
let editingId = null;

const toast = document.getElementById("toast");
const sidebar = document.getElementById("sidebar");

// ==========================================
// FUNCIONES AUXILIARES DE API Y NOTIFICACIONES
// ==========================================

async function apiRequest(endpoint, options = {}) {
  const response = await fetch(`/api${endpoint}`, {
    ...options,
    headers: {
      ...(options.body ? { "Content-Type": "application/json" } : {}),
      ...options.headers
    }
  });

  let result;

  try {
    result = await response.json();
  } catch {
    throw new Error("El servidor devolvió una respuesta inválida.");
  }

  if (!response.ok || result.success === false) {
    throw new Error(
      result.message || `Error en la solicitud (${response.status}).`
    );
  }

  return result;
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");

  clearTimeout(showToast.timeout);

  showToast.timeout = setTimeout(() => {
    toast.classList.remove("show");
  }, 3000);
}

async function checkApiConnection() {
  try {
    const result = await apiRequest("/health");

    if (result.success) {
      console.log("Conexión con FIFPRO API establecida.");
    }
  } catch (error) {
    console.error("Error de conexión con la API:", error.message);
    showToast("No se pudo conectar con el servidor.");
  }
}

// ==========================================
// REFERENCIAS A MÓDULOS CRUD
// ==========================================

const crudModules = {
  teams: {
    section: document.getElementById("teamsSection"),
    rows: document.getElementById("teamRows"),
    endpoint: "/equipos",
    columns: [
      "id_equipo", "nombre", "ciudad", "pais", "sigla"
    ],
    colspan: 6
  },

  players: {
    section: document.getElementById("playersSection"),
    rows: document.getElementById("playerRows"),
    endpoint: "/jugadores",
    columns: [
      "id_jugador", "nombres", "apellidos", "nombre_equipo",
      "fecha_nacimiento", "posicion", "numero_camiseta"
    ],
    colspan: 7
  },

  tournaments: {
    section: document.getElementById("tournamentsSection"),
    rows: document.getElementById("tournamentRows"),
    endpoint: "/torneos",
    columns: [
      "id_torneo", "nombre", "temporada",
      "fecha_inicio", "fecha_fin", "estado"
    ],
    colspan: 7
  },

  stadiums: {
    section: document.getElementById("stadiumsSection"),
    rows: document.getElementById("stadiumRows"),
    endpoint: "/estadios",
    columns: [
      "id_estadio", "nombre", "direccion", "ciudad"
    ],
    colspan: 5
  },

  facilities: {
    section: document.getElementById("facilitiesSection"),
    rows: document.getElementById("facilityRows"),
    endpoint: "/localidades",
    columns: [
      "id_localidad", "nombre", "nombre_estadio",
      "tipo", "capacidad"
    ],
    colspan: 6
  },

  matches: {
    section: document.getElementById("matchesSection"),
    rows: document.getElementById("matchManagementRows"),
    endpoint: "/partidos",
    columns: [
      "id_partido", "equipo_local", "equipo_visitante",
      "fecha_hora", "nombre_estadio", "nombre_torneo",
      "goles_local", "goles_visitante", "estado"
    ],
    colspan: 8
  }
};

// ==========================================
// CONFIGURACIÓN DE FORMULARIOS CRUD
// ==========================================

const formFields = {
  teams: [
    { name: "nombre", label: "Nombre del equipo", type: "text" },
    { name: "ciudad", label: "Ciudad", type: "text" },
    { name: "pais", label: "País", type: "text" },
    { name: "sigla", label: "Sigla", type: "text" }
  ],

  players: [
    {
      name: "id_equipo",
      label: "Equipo",
      type: "select",
      endpoint: "/equipos",
      valueField: "id_equipo",
      labelField: "nombre"
    },
    { name: "nombres", label: "Nombres", type: "text" },
    { name: "apellidos", label: "Apellidos", type: "text" },
    { name: "fecha_nacimiento", label: "Fecha de nacimiento", type: "date" },
    { name: "posicion", label: "Posición", type: "text" },
    { name: "numero_camiseta", label: "Número de camiseta", type: "number", min: 0 }
  ],

  tournaments: [
    { name: "nombre", label: "Nombre del torneo", type: "text" },
    { name: "temporada", label: "Temporada", type: "text" },
    { name: "fecha_inicio", label: "Fecha de inicio", type: "date" },
    { name: "fecha_fin", label: "Fecha de finalización", type: "date" },
    { name: "estado", label: "Estado", type: "text" }
  ],

  stadiums: [
    { name: "nombre", label: "Nombre del estadio", type: "text" },
    { name: "direccion", label: "Dirección", type: "text" },
    { name: "ciudad", label: "Ciudad", type: "text" }
  ],

  facilities: [
    {
      name: "id_estadio",
      label: "Estadio",
      type: "select",
      endpoint: "/estadios",
      valueField: "id_estadio",
      labelField: "nombre"
    },
    { name: "nombre", label: "Nombre de la localidad", type: "text" },
    { name: "tipo", label: "Tipo de localidad", type: "text" },
    { name: "capacidad", label: "Capacidad", type: "number", min: 0 }
  ],

  matches: [
    {
      name: "id_equipo_local",
      label: "Equipo local",
      type: "select",
      endpoint: "/equipos",
      valueField: "id_equipo",
      labelField: "nombre"
    },
    {
      name: "id_equipo_visitante",
      label: "Equipo visitante",
      type: "select",
      endpoint: "/equipos",
      valueField: "id_equipo",
      labelField: "nombre"
    },
    {
      name: "id_estadio",
      label: "Estadio",
      type: "select",
      endpoint: "/estadios",
      valueField: "id_estadio",
      labelField: "nombre"
    },
    {
      name: "id_torneo",
      label: "Torneo (opcional)",
      type: "select",
      endpoint: "/torneos",
      valueField: "id_torneo",
      labelField: "nombre",
      required: false
    },
    { name: "fecha_hora", label: "Fecha y hora", type: "datetime-local" },
    { name: "tipo_partido", label: "Tipo de partido", type: "text" },
    { name: "goles_local", label: "Goles del equipo local", type: "number", min: 0, required: false },
    { name: "goles_visitante", label: "Goles del equipo visitante", type: "number", min: 0, required: false },
    { name: "estado", label: "Estado del partido", type: "text" }
  ]
};

// Secciones del panel general
const dashboardSections = [
  document.querySelector(".stats-grid"),
  document.querySelector(".content-grid"),
  document.querySelector(".bottom-grid")
];

// ==========================================
// UTILIDADES DE PRESENTACIÓN
// ==========================================

function createCell(value) {
  const cell = document.createElement("td");
  cell.textContent = value ?? "—";
  return cell;
}

function formatDate(value) {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return date.toLocaleDateString("es-CO");
}

function formatDateTime(value) {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return date.toLocaleString("es-CO", {
    dateStyle: "short",
    timeStyle: "short"
  });
}

// ==========================================
// GENERACIÓN DINÁMICA DE FORMULARIOS
// ==========================================

async function renderForm(moduleName, record = {}) {
  const fields = formFields[moduleName];

  if (!fields) {
    throw new Error("No existe configuración para este formulario.");
  }

  dynamicFormFields.replaceChildren();

  for (const field of fields) {
    const label = document.createElement("label");
    label.textContent = field.label;

    let input;

    if (field.type === "select") {
      input = document.createElement("select");

      const emptyOption = document.createElement("option");
      emptyOption.value = "";
      emptyOption.textContent = "Selecciona una opción";
      input.appendChild(emptyOption);

      const result = await apiRequest(field.endpoint);
      const options = result.data || [];

      options.forEach(option => {
        const optionElement = document.createElement("option");

        optionElement.value = option[field.valueField];
        optionElement.textContent = option[field.labelField];

        input.appendChild(optionElement);
      });

    } else {
      input = document.createElement("input");
      input.type = field.type;

      if (field.min !== undefined) {
        input.min = field.min;
      }
    }

    input.name = field.name;
    input.required = field.required !== false;

    if (record[field.name] !== undefined && record[field.name] !== null) {
      let value = record[field.name];

      if (field.type === "datetime-local" && value) {
        value = String(value).slice(0, 16);
      }

      if (field.type === "date" && value) {
        value = String(value).slice(0, 10);
      }

      input.value = value;
    }

    label.appendChild(input);
    dynamicFormFields.appendChild(label);
  }
}

// ==========================================
// CARGA DE MÓDULOS
// ==========================================

async function loadModule(page) {
  const module = crudModules[page];

  if (!module || !module.rows) return;

  module.rows.innerHTML = `
    <tr>
      <td colspan="${module.colspan}">Cargando información...</td>
    </tr>
  `;

  try {
    const result = await apiRequest(module.endpoint);
    const records = result.data || [];

    if (records.length === 0) {
      module.rows.innerHTML = `
        <tr>
          <td colspan="${module.colspan}">
            No hay registros disponibles.
          </td>
        </tr>
      `;
      return;
    }

    module.rows.replaceChildren();

    records.forEach(record => {
      const row = document.createElement("tr");

      // PARTIDOS
      if (page === "matches") {
        row.appendChild(createCell(record.id_partido));

        row.appendChild(
          createCell(
            `${record.equipo_local} vs ${record.equipo_visitante}`
          )
        );

        row.appendChild(createCell(formatDateTime(record.fecha_hora)));
        row.appendChild(createCell(record.nombre_estadio));
        row.appendChild(createCell(record.nombre_torneo || "Amistoso"));

        const score =
          record.goles_local === null || record.goles_visitante === null
            ? "Por jugar"
            : `${record.goles_local} - ${record.goles_visitante}`;

        row.appendChild(createCell(score));
        row.appendChild(createCell(record.estado));

      // JUGADORES
      } else if (page === "players") {
        row.appendChild(createCell(record.id_jugador));

        row.appendChild(
          createCell(
            `${record.nombres || ""} ${record.apellidos || ""}`.trim()
          )
        );

        row.appendChild(createCell(record.nombre_equipo));
        row.appendChild(createCell(formatDate(record.fecha_nacimiento)));
        row.appendChild(createCell(record.posicion));
        row.appendChild(createCell(record.numero_camiseta));

      // DEMÁS MÓDULOS
      } else {
        module.columns.forEach(column => {
          let value = record[column];

          if (
            column === "fecha_nacimiento" ||
            column === "fecha_inicio" ||
            column === "fecha_fin"
          ) {
            value = formatDate(value);
          }

          row.appendChild(createCell(value));
        });
      }

      // COLUMNA DE ACCIONES
      const actionsCell = document.createElement("td");

      const idFields = {
        teams: "id_equipo",
        players: "id_jugador",
        tournaments: "id_torneo",
        stadiums: "id_estadio",
        facilities: "id_localidad",
        matches: "id_partido"
      };

      const recordId = record[idFields[page]];

      const editButton = document.createElement("button");
      editButton.type = "button";
      editButton.className = "action-btn edit-btn";
      editButton.textContent = "Editar";
      editButton.dataset.action = "edit";
      editButton.dataset.id = recordId;

      const deleteButton = document.createElement("button");
      deleteButton.type = "button";
      deleteButton.className = "action-btn delete-btn";
      deleteButton.textContent = "Eliminar";
      deleteButton.dataset.action = "delete";
      deleteButton.dataset.id = recordId;

      actionsCell.append(editButton, deleteButton);
      row.appendChild(actionsCell);

      module.rows.appendChild(row);
    });

  } catch (error) {
    console.error(`Error al cargar ${page}:`, error);

    module.rows.innerHTML = `
      <tr>
        <td colspan="${module.colspan}">
          No se pudo cargar la información.
        </td>
      </tr>
    `;

    showToast(error.message);
  }
}

// ==========================================
// EVENTOS CRUD: EDITAR Y ELIMINAR
// ==========================================

Object.entries(crudModules).forEach(([page, module]) => {
  module.rows.addEventListener("click", async event => {
    const button = event.target.closest("button[data-action]");

    if (!button) return;

    const action = button.dataset.action;
    const id = button.dataset.id;

    if (!id) return;

    // EDITAR REGISTRO
    if (action === "edit") {
      try {
        const result = await apiRequest(module.endpoint);

        const idFields = {
          teams: "id_equipo",
          players: "id_jugador",
          tournaments: "id_torneo",
          stadiums: "id_estadio",
          facilities: "id_localidad",
          matches: "id_partido"
        };

        const idField = idFields[page];

        const record = (result.data || []).find(item => {
          return String(item[idField]) === String(id);
        });

        if (!record) {
          showToast("No se encontró el registro.");
          return;
        }

        currentModule = page;
        editingId = id;

        modalTitle.textContent = `Editar: ${pageInfo[page][0]}`;
        saveRecordButton.textContent = "Guardar cambios";

        await renderForm(page, record);
        openModal();

      } catch (error) {
        console.error("Error al editar:", error);
        showToast(error.message);
      }
    }

    // ELIMINAR REGISTRO
    if (action === "delete") {
      const confirmed = confirm(
        "¿Estás seguro de que deseas eliminar este registro? Esta acción no se puede deshacer."
      );

      if (!confirmed) return;

      try {
        button.disabled = true;

        await apiRequest(`${module.endpoint}/${id}`, {
          method: "DELETE"
        });

        showToast("Registro eliminado correctamente.");

        await loadModule(page);
        await loadDashboard();

      } catch (error) {
        console.error("Error al eliminar:", error);
        showToast(error.message);
        button.disabled = false;
      }
    }
  });
});

// ==========================================
// CARGA DE INDICADORES DEL DASHBOARD
// ==========================================

async function loadDashboard() {
  const counters = [
    { endpoint: "/partidos", element: "totalMatches" },
    { endpoint: "/equipos", element: "totalTeams" },
    { endpoint: "/estadios", element: "totalStadiums" },
    { endpoint: "/localidades", element: "totalLocalities" }
  ];

  for (const counter of counters) {
    try {
      const result = await apiRequest(counter.endpoint);
      const element = document.getElementById(counter.element);

      if (element) {
        element.textContent = (result.data || []).length;
      }
    } catch (error) {
      console.error("Error al cargar indicador:", error);
    }
  }

  try {
    const result = await apiRequest("/partidos");

    const matches = (result.data || [])
      .filter(match => match.estado?.toLowerCase() !== "finalizado")
      .slice(0, 5);

    const matchRows = document.getElementById("matchRows");

    if (!matchRows) return;

    matchRows.replaceChildren();

    if (matches.length === 0) {
      matchRows.innerHTML = `
        <tr>
          <td colspan="4">No hay próximos partidos programados.</td>
        </tr>
      `;
      return;
    }

    matches.forEach(match => {
      const row = document.createElement("tr");

      row.appendChild(
        createCell(`${match.equipo_local} vs ${match.equipo_visitante}`)
      );

      row.appendChild(createCell(formatDateTime(match.fecha_hora)));
      row.appendChild(createCell(match.nombre_torneo || "Amistoso"));
      row.appendChild(createCell(match.estado));

      matchRows.appendChild(row);
    });

  } catch (error) {
    console.error("Error al cargar próximos partidos:", error);
  }
}

// ==========================================
// NAVEGACIÓN
// ==========================================

function navigate(page) {
  const selectedPage = pageInfo[page] ? page : "dashboard";
  const info = pageInfo[selectedPage];

  // Actualizar menú lateral.
  navItems.forEach(item => {
    item.classList.toggle(
      "active",
      item.dataset.page === selectedPage
    );
  });

  // Actualizar títulos.
  title.innerHTML = `${info[0]}<span>.</span>`;
  description.textContent = info[1];
  breadcrumb.textContent = info[0];

  // Mostrar u ocultar dashboard.
  dashboardSections.forEach(section => {
    if (section) {
      section.hidden = selectedPage !== "dashboard";
    }
  });

  // Mostrar u ocultar módulos CRUD.
  Object.entries(crudModules).forEach(([key, module]) => {
    if (module.section) {
      module.section.hidden = selectedPage !== key;
    }
  });

  // Cargar datos.
  if (selectedPage === "dashboard") {
    loadDashboard();
  } else {
    loadModule(selectedPage);
  }

  // Configurar botón principal.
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

primaryAction.addEventListener("click", async () => {
  const page = primaryAction.dataset.page;

  if (!crudModules[page]) return;

  currentModule = page;
  editingId = null;

  try {
    matchForm.reset();

    modalTitle.textContent =
      page === "matches"
        ? "Programar partido"
        : `Nuevo registro: ${pageInfo[page][0]}`;

    saveRecordButton.textContent = "Guardar registro";

    await renderForm(page);

    openModal();

  } catch (error) {
    console.error("Error al abrir el formulario:", error);
    showToast(error.message);
  }
});

// ==========================================
// MODAL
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
// FORMULARIOS CRUD
// ==========================================

matchForm.addEventListener("submit", async event => {
  event.preventDefault();

  if (!currentModule || !crudModules[currentModule]) return;

  const module = crudModules[currentModule];

  try {
    saveRecordButton.disabled = true;
    saveRecordButton.textContent = "Guardando...";

    const formData = new FormData(matchForm);
    const data = Object.fromEntries(formData.entries());

    // Convertir identificadores y campos numéricos.
    Object.keys(data).forEach(key => {
      if (
        key.startsWith("id_") ||
        key === "numero_camiseta" ||
        key === "capacidad" ||
        key === "goles_local" ||
        key === "goles_visitante"
      ) {
        data[key] = data[key] === "" ? null : Number(data[key]);
      }
    });

    const isEditing = editingId !== null;
    const method = isEditing ? "PUT" : "POST";

    const endpoint = isEditing
      ? `${module.endpoint}/${editingId}`
      : module.endpoint;

    await apiRequest(endpoint, {
      method,
      body: JSON.stringify(data)
    });

    closeModal();
    matchForm.reset();

    editingId = null;

    showToast(
      isEditing
        ? "Registro actualizado correctamente."
        : "Registro creado correctamente."
    );

    await loadModule(currentModule);
    await loadDashboard();

  } catch (error) {
    console.error("Error al guardar registro:", error);
    showToast(error.message);

  } finally {
    saveRecordButton.disabled = false;
    saveRecordButton.textContent = "Guardar registro";
  }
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
