// ======================== CONFIG ========================
const API_BASE = "http://localhost:3000/api/tasks";

// ======================== STATE ========================
let allTasks = [];
let editingTaskId = null;
let activeFilter = 'all';

// ======================== DOM REFS ========================
const tasksGrid      = document.getElementById('tasks');
const taskForm       = document.getElementById('taskForm');
const searchInput    = document.getElementById('search');
const modalOverlay   = document.getElementById('modalOverlay');
const modalTitle     = document.getElementById('modalTitle');
const btnSubmit      = document.getElementById('btnSubmit');
const btnOpenModal   = document.getElementById('btnOpenModal');
const btnCloseModal  = document.getElementById('btnCloseModal');
const btnCancel      = document.getElementById('btnCancel');
const activeCountEl  = document.getElementById('activeCount');
const toast          = document.getElementById('toast');
const filterBtns     = document.querySelectorAll('.filter-btn');

// ======================== INIT ========================
document.addEventListener('DOMContentLoaded', () => {
    bindEvents();
    loadTasks();
});

function bindEvents() {
    taskForm.addEventListener('submit', handleFormSubmit);
    searchInput.addEventListener('input', renderVisible);
    btnOpenModal.addEventListener('click', openModal);
    btnCloseModal.addEventListener('click', closeModal);
    btnCancel.addEventListener('click', closeModal);
    modalOverlay.addEventListener('click', (e) => { if (e.target === modalOverlay) closeModal(); });

    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            filterBtns.forEach(b => b.classList.remove('filter-btn--active'));
            btn.classList.add('filter-btn--active');
            activeFilter = btn.dataset.filter;
            renderVisible();
        });
    });

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') closeModal();
    });
}

// ======================== MODAL ========================
function openModal(taskData = null) {
    taskForm.reset();
    if (taskData) {
        modalTitle.textContent = 'Editar Tarea';
        btnSubmit.textContent  = 'Guardar Cambios';
        document.getElementById('title').value       = taskData.Title;
        document.getElementById('description').value = taskData.Description;
        document.getElementById('priority').value    = taskData.Priority;
        document.getElementById('estado').value      = taskData.Estado;
        editingTaskId = taskData._id;
    } else {
        modalTitle.textContent = 'Nueva Tarea';
        btnSubmit.textContent  = 'Crear Tarea';
        editingTaskId = null;
    }
    modalOverlay.classList.add('is-open');
}

function closeModal() {
    modalOverlay.classList.remove('is-open');
    taskForm.reset();
    editingTaskId = null;
}

// ======================== TOAST ========================
let toastTimer;
function showToast(msg, type = 'success') {
    clearTimeout(toastTimer);
    toast.textContent = msg;
    toast.className   = `toast toast--${type} show`;
    toastTimer = setTimeout(() => { toast.className = 'toast'; }, 3200);
}

// ======================== LOAD TASKS ========================
async function loadTasks() {
    try {
        const res  = await fetch(API_BASE);
        const data = await res.json();
        if (data.success) {
            allTasks = data.data;
            updateSidebarCount();
            renderVisible();
        }
    } catch (err) {
        showToast('Error al cargar las tareas. ¿Está corriendo el backend?', 'error');
    }
}

// ======================== RENDER ========================
function renderVisible() {
    const query    = searchInput.value.trim().toLowerCase();
    let filtered   = allTasks;

    // Filter by status
    if (activeFilter !== 'all') {
        filtered = filtered.filter(t => t.Estado === activeFilter);
    }

    // Filter by search query
    if (query) {
        filtered = filtered.filter(t => t.Title.toLowerCase().includes(query));
    }

    displayTasks(filtered);
}

function displayTasks(tasks) {
    // Remove existing cards (keep emptyState in DOM)
    tasksGrid.querySelectorAll('.task-card').forEach(c => c.remove());

    const emptyState = document.getElementById('emptyState');

    if (tasks.length === 0) {
        emptyState.style.display = 'flex';
        return;
    }

    emptyState.style.display = 'none';

    tasks.forEach((task, i) => {
        const card = buildCard(task);
        card.style.animationDelay = `${i * 45}ms`;
        tasksGrid.appendChild(card);
    });
}

function buildCard(task) {
    const card = document.createElement('div');
    card.className = 'task-card';
    card.setAttribute('data-priority', task.Priority);

    const startDate    = task.StartDate ? formatDate(task.StartDate) : '—';
    const deadlineDate = task.Deadline  ? formatDate(task.Deadline)  : '—';

    card.innerHTML = `
        <div class="card__header">
            <h3 class="card__title">${escapeHtml(task.Title)}</h3>
            <span class="card__priority-badge card__priority-badge--${task.Priority}">${task.Priority}</span>
        </div>

        <p class="card__description">${escapeHtml(task.Description)}</p>

        <div class="card__dates">
            <div class="card__date">
                <span class="card__date-label">Inicio</span>
                <span class="card__date-value">${startDate}</span>
            </div>
            <div class="card__date">
                <span class="card__date-label">Límite</span>
                <span class="card__date-value">${deadlineDate}</span>
            </div>
        </div>

        <div class="card__footer">
            <span class="card__status" data-status="${task.Estado}">${task.Estado}</span>
            <div class="card__actions">
                <button class="card__btn card__btn--edit" title="Editar" data-id="${task._id}">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
                        <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
                    </svg>
                </button>
                <button class="card__btn card__btn--delete" title="Eliminar" data-id="${task._id}">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/>
                        <path d="M10 11v6"/><path d="M14 11v6"/>
                        <path d="M9 6V4h6v2"/>
                    </svg>
                </button>
            </div>
        </div>
    `;

    card.querySelector('.card__btn--edit').addEventListener('click', () => editTask(task._id));
    card.querySelector('.card__btn--delete').addEventListener('click', () => deleteTask(task._id, task.Title));

    return card;
}

// ======================== FORM SUBMIT ========================
async function handleFormSubmit(e) {
    e.preventDefault();

    const title       = document.getElementById('title').value.trim();
    const description = document.getElementById('description').value.trim();
    const priority    = document.getElementById('priority').value;
    const estado      = document.getElementById('estado').value;

    if (!title || !description || !priority || !estado) {
        showToast('Por favor completa todos los campos', 'error');
        return;
    }

    const payload = { Title: title, Description: description, Priority: priority, Estado: estado };

    const endpoint = editingTaskId ? `${API_BASE}/${editingTaskId}` : API_BASE;
    const method   = editingTaskId ? 'PUT' : 'POST';

    btnSubmit.disabled = true;
    btnSubmit.textContent = 'Guardando…';

    try {
        const res = await fetch(endpoint, {
            method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });

        const data = await res.json();

        if (res.ok && data.success) {
            closeModal();
            await loadTasks();
            showToast(editingTaskId ? '✓ Tarea actualizada' : '✓ Tarea creada exitosamente');
        } else {
            showToast(data.message || 'Error al guardar la tarea', 'error');
        }
    } catch (err) {
        showToast('Error de conexión con el servidor', 'error');
    } finally {
        btnSubmit.disabled = false;
        btnSubmit.textContent = editingTaskId ? 'Guardar Cambios' : 'Crear Tarea';
    }
}

// ======================== EDIT TASK ========================
async function editTask(id) {
    try {
        const res  = await fetch(`${API_BASE}/${id}`);
        const data = await res.json();
        if (data.success) {
            openModal(data.data);
        } else {
            showToast('No se pudo cargar la tarea', 'error');
        }
    } catch (err) {
        showToast('Error al obtener la tarea', 'error');
    }
}

// ======================== DELETE TASK ========================
async function deleteTask(id, title) {
    if (!confirm(`¿Eliminar la tarea "${title}"?`)) return;

    try {
        const res  = await fetch(`${API_BASE}/${id}`, { method: 'DELETE' });
        const data = await res.json();
        if (res.ok && data.success) {
            await loadTasks();
            showToast('🗑 Tarea eliminada');
        } else {
            showToast(data.message || 'Error al eliminar', 'error');
        }
    } catch (err) {
        showToast('Error de conexión', 'error');
    }
}

// ======================== SIDEBAR COUNT ========================
function updateSidebarCount() {
    const active = allTasks.filter(t => t.Estado !== 'Finalizado').length;
    activeCountEl.textContent = active;
}

// ======================== HELPERS ========================
function formatDate(dateStr) {
    const d = new Date(dateStr);
    return d.toLocaleDateString('es-CO', { day: '2-digit', month: 'short', year: 'numeric' });
}

function escapeHtml(str) {
    const map = { '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' };
    return String(str).replace(/[&<>"']/g, m => map[m]);
}
