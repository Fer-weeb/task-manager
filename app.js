let tareas = JSON.parse(localStorage.getItem("tareas")) || [];
let filtroActual = "todas";

// ── Fecha en header ──────────────────────────────────────
const fechaEl = document.getElementById("fecha");
const hoy = new Date();
fechaEl.textContent = hoy.toLocaleDateString("es-ES", {
    weekday: "long", day: "numeric", month: "long"
});

// ── Persistencia ─────────────────────────────────────────
function guardar() {
    localStorage.setItem("tareas", JSON.stringify(tareas));
}

// ── Estadísticas ─────────────────────────────────────────
function actualizarStats() {
    const total     = tareas.length;
    const hechas    = tareas.filter(t => t.completada).length;
    const pendientes = total - hechas;
    const pct       = total === 0 ? 0 : Math.round((hechas / total) * 100);

    document.getElementById("totalCount").textContent   = total;
    document.getElementById("doneCount").textContent    = hechas;
    document.getElementById("pendingCount").textContent = pendientes;
    document.getElementById("progressFill").style.width = pct + "%";
}

// ── Render ────────────────────────────────────────────────
function render() {
    const lista = document.getElementById("lista");
    const emptyState = document.getElementById("emptyState");
    lista.innerHTML = "";

    const filtradas = tareas.filter(t => {
        if (filtroActual === "completadas") return t.completada;
        if (filtroActual === "pendientes")  return !t.completada;
        return true;
    });

    emptyState.classList.toggle("visible", filtradas.length === 0);

    filtradas.forEach((t) => {
        const indexReal = tareas.indexOf(t);

        const li = document.createElement("li");
        if (t.completada) li.classList.add("completada");

        // Checkbox
        const checkbox = document.createElement("div");
        checkbox.className = "checkbox";
        checkbox.innerHTML = `
            <svg class="check-icon" width="12" height="12" viewBox="0 0 24 24" fill="none"
                 stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
                <polyline points="20 6 9 17 4 12"></polyline>
            </svg>`;

        // Texto
        const texto = document.createElement("span");
        texto.className = "task-text";
        texto.textContent = t.texto;

        // Botón eliminar
        const btnEliminar = document.createElement("button");
        btnEliminar.className = "delete-btn";
        btnEliminar.title = "Eliminar tarea";
        btnEliminar.innerHTML = `
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none"
                 stroke="currentColor" stroke-width="2" stroke-linecap="round">
                <polyline points="3 6 5 6 21 6"></polyline>
                <path d="M19 6l-1 14H6L5 6"></path>
                <path d="M10 11v6M14 11v6"></path>
                <path d="M9 6V4h6v2"></path>
            </svg>`;

        // Toggle completada
        li.onclick = () => {
            tareas[indexReal].completada = !tareas[indexReal].completada;
            guardar();
            actualizarStats();
            render();
        };

        // Eliminar
        btnEliminar.onclick = (e) => {
            e.stopPropagation();
            li.style.transform = "translateX(20px)";
            li.style.opacity = "0";
            li.style.transition = "all 0.2s";
            setTimeout(() => {
                tareas.splice(indexReal, 1);
                guardar();
                actualizarStats();
                render();
            }, 200);
        };

        li.append(checkbox, texto, btnEliminar);
        lista.appendChild(li);
    });

    actualizarStats();
}

// ── Agregar tarea ─────────────────────────────────────────
function agregarTarea() {
    const input = document.getElementById("tareaInput");
    const texto = input.value.trim();
    if (!texto) return;

    tareas.unshift({ texto, completada: false });
    input.value = "";
    input.focus();

    guardar();
    render();
}

// ── Filtros ───────────────────────────────────────────────
function filtrar(btn) {
    document.querySelectorAll(".filter-btn").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    filtroActual = btn.dataset.filter;
    render();
}

// ── Enter para agregar ────────────────────────────────────
document.getElementById("tareaInput").addEventListener("keydown", (e) => {
    if (e.key === "Enter") agregarTarea();
});

// ── Init ──────────────────────────────────────────────────
render();
