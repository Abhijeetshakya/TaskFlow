/* =============================================
   TaskFlow — Main App JavaScript
   REST API: Spring Boot @ http://localhost:8080
   ============================================= */

const API = '/api/tasks';

// ── State ──────────────────────────────────────
let allTasks = [];
let currentFilter = 'all';
let currentSort   = 'newest';
let currentView   = 'grid';
let deleteTargetId = null;

// ── DOM Refs ────────────────────────────────────
const taskGrid       = document.getElementById('taskGrid');
const emptyState     = document.getElementById('emptyState');
const taskModal      = document.getElementById('taskModal');
const deleteModal    = document.getElementById('deleteModal');
const taskForm       = document.getElementById('taskForm');
const taskIdInput    = document.getElementById('taskId');
const taskTitle      = document.getElementById('taskTitle');
const taskDesc       = document.getElementById('taskDesc');
const taskStatus     = document.getElementById('taskStatus');
const taskPriority   = document.getElementById('taskPriority');
const taskCategory   = document.getElementById('taskCategory');
const taskDueDate    = document.getElementById('taskDueDate');
const modalTitle     = document.getElementById('modalTitle');
const submitBtn      = document.getElementById('submitBtn');
const searchInput    = document.getElementById('searchInput');
const sortSelect     = document.getElementById('sortSelect');
const taskCount      = document.getElementById('taskCount');
const pageTitle      = document.getElementById('pageTitle');
const pageSubtitle   = document.getElementById('pageSubtitle');
const themeToggle    = document.getElementById('themeToggle');
const themeIcon      = document.getElementById('themeIcon');
const themeLabel     = document.getElementById('themeLabel');
const sidebar        = document.getElementById('sidebar');
const sidebarToggle  = document.getElementById('sidebarToggle');

// ═══════════════════════════════════════════════
//  THEME MANAGEMENT
// ═══════════════════════════════════════════════
function initTheme() {
  const saved = localStorage.getItem('taskflow-theme') || 'dark';
  applyTheme(saved);
}

function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  localStorage.setItem('taskflow-theme', theme);
  if (theme === 'dark') {
    themeIcon.textContent  = '🌙';
    themeLabel.textContent = 'Dark Mode';
  } else {
    themeIcon.textContent  = '☀️';
    themeLabel.textContent = 'Light Mode';
  }
}

themeToggle.addEventListener('click', () => {
  const current = document.documentElement.getAttribute('data-theme');
  applyTheme(current === 'dark' ? 'light' : 'dark');
});

// ═══════════════════════════════════════════════
//  SIDEBAR
// ═══════════════════════════════════════════════
sidebarToggle.addEventListener('click', () => {
  sidebar.classList.toggle('collapsed');
});

// ═══════════════════════════════════════════════
//  API CALLS
// ═══════════════════════════════════════════════
async function fetchAll() {
  try {
    const res = await fetch(API);
    if (!res.ok) throw new Error('Failed to fetch tasks');
    allTasks = await res.json();
    renderTasks();
    updateStats();
    updateBadges();
  } catch (err) {
    showToast('🚨 Could not load tasks — is the server running?', 'error');
  }
}

async function createTask(data) {
  const res = await fetch(API, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error('Create failed');
  return res.json();
}

async function updateTask(id, data) {
  const res = await fetch(`${API}/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error('Update failed');
  return res.json();
}

async function deleteTask(id) {
  const res = await fetch(`${API}/${id}`, { method: 'DELETE' });
  if (!res.ok) throw new Error('Delete failed');
}

async function fetchStats() {
  try {
    const res = await fetch(`${API}/stats`);
    return res.json();
  } catch { return {}; }
}

// ═══════════════════════════════════════════════
//  RENDER & FILTER
// ═══════════════════════════════════════════════
function getFilteredTasks() {
  let tasks = [...allTasks];

  // Filter
  if (currentFilter !== 'all') {
    const [type, val] = currentFilter.split('-');
    if (type === 'status')   tasks = tasks.filter(t => t.status === val);
    if (type === 'priority') tasks = tasks.filter(t => t.priority === val);
  }

  // Search
  const q = searchInput.value.trim().toLowerCase();
  if (q) {
    tasks = tasks.filter(t =>
      t.title.toLowerCase().includes(q) ||
      (t.description && t.description.toLowerCase().includes(q)) ||
      (t.category && t.category.toLowerCase().includes(q))
    );
  }

  // Sort
  switch (currentSort) {
    case 'oldest':
      tasks.sort((a,b) => new Date(a.createdAt) - new Date(b.createdAt)); break;
    case 'priority': {
      const p = { HIGH: 0, MEDIUM: 1, LOW: 2 };
      tasks.sort((a,b) => p[a.priority] - p[b.priority]); break;
    }
    case 'title':
      tasks.sort((a,b) => a.title.localeCompare(b.title)); break;
    default: // newest
      tasks.sort((a,b) => new Date(b.createdAt) - new Date(a.createdAt));
  }

  return tasks;
}

function renderTasks() {
  const tasks = getFilteredTasks();
  taskCount.textContent = `${tasks.length} task${tasks.length !== 1 ? 's' : ''}`;

  if (tasks.length === 0) {
    taskGrid.style.display = 'none';
    emptyState.style.display = 'flex';
    return;
  }

  taskGrid.style.display = 'grid';
  emptyState.style.display = 'none';
  taskGrid.innerHTML = tasks.map(renderCard).join('');

  // Attach card events
  taskGrid.querySelectorAll('[data-edit]').forEach(btn => {
    btn.addEventListener('click', e => { e.stopPropagation(); openEditModal(+btn.dataset.edit); });
  });
  taskGrid.querySelectorAll('[data-delete]').forEach(btn => {
    btn.addEventListener('click', e => { e.stopPropagation(); openDeleteModal(+btn.dataset.delete); });
  });
  taskGrid.querySelectorAll('.task-card').forEach(card => {
    card.addEventListener('click', () => openEditModal(+card.dataset.id));
  });
}

function renderCard(task) {
  const isOverdue = task.dueDate && new Date(task.dueDate) < new Date() && task.status !== 'DONE';
  const statusLabel = { TODO: 'To Do', IN_PROGRESS: 'In Progress', DONE: 'Done' }[task.status] || task.status;
  const priorityLabel = { HIGH: '🔴 High', MEDIUM: '🟡 Medium', LOW: '🟢 Low' }[task.priority] || task.priority;
  const statusEmoji = { TODO: '📋', IN_PROGRESS: '🔄', DONE: '✅' }[task.status] || '';
  const dateFormatted = task.createdAt
    ? new Date(task.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
    : '';

  return `
    <article class="task-card status-${task.status}" data-id="${task.id}" tabindex="0" aria-label="Task: ${escHtml(task.title)}">
      <div class="card-header">
        <h3 class="card-title">${escHtml(task.title)}</h3>
        <div class="card-actions">
          <button class="action-btn" data-edit="${task.id}" title="Edit task" aria-label="Edit ${escHtml(task.title)}">✏️</button>
          <button class="action-btn delete" data-delete="${task.id}" title="Delete task" aria-label="Delete ${escHtml(task.title)}">🗑️</button>
        </div>
      </div>

      ${task.description ? `<p class="card-description">${escHtml(task.description)}</p>` : ''}

      <div class="card-meta">
        <span class="badge badge-status-${task.status}">${statusEmoji} ${statusLabel}</span>
        <span class="badge badge-priority-${task.priority}">${priorityLabel}</span>
        ${task.category ? `<span class="badge badge-category">🏷️ ${escHtml(task.category)}</span>` : ''}
      </div>

      <div class="card-footer">
        ${task.dueDate
          ? `<span class="due-date ${isOverdue ? 'overdue' : ''}">
               ${isOverdue ? '⚠️' : '📅'} ${task.dueDate}
             </span>`
          : '<span></span>'}
        <span class="card-timestamp">${dateFormatted}</span>
      </div>
    </article>`;
}

function escHtml(str) {
  if (!str) return '';
  return str.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

// ═══════════════════════════════════════════════
//  STATS
// ═══════════════════════════════════════════════
function updateStats() {
  const total      = allTasks.length;
  const todo       = allTasks.filter(t => t.status === 'TODO').length;
  const inProgress = allTasks.filter(t => t.status === 'IN_PROGRESS').length;
  const done       = allTasks.filter(t => t.status === 'DONE').length;
  const high       = allTasks.filter(t => t.priority === 'HIGH').length;

  animateNumber('stat-total-val',      total);
  animateNumber('stat-inprogress-val', inProgress);
  animateNumber('stat-done-val',       done);
  animateNumber('stat-high-val',       high);
}

function updateBadges() {
  const counts = {
    'all':              allTasks.length,
    'todo':             allTasks.filter(t => t.status === 'TODO').length,
    'inprogress':       allTasks.filter(t => t.status === 'IN_PROGRESS').length,
    'done':             allTasks.filter(t => t.status === 'DONE').length,
    'high':             allTasks.filter(t => t.priority === 'HIGH').length,
    'medium':           allTasks.filter(t => t.priority === 'MEDIUM').length,
    'low':              allTasks.filter(t => t.priority === 'LOW').length,
  };
  Object.entries(counts).forEach(([key, val]) => {
    const el = document.getElementById(`badge-${key}`);
    if (el) el.textContent = val;
  });
}

function animateNumber(id, target) {
  const el = document.getElementById(id);
  if (!el) return;
  const start = parseInt(el.textContent) || 0;
  if (start === target) return;
  const duration = 500;
  const startTime = performance.now();
  function step(now) {
    const elapsed = now - startTime;
    const progress = Math.min(elapsed / duration, 1);
    const ease = 1 - Math.pow(1 - progress, 3);
    el.textContent = Math.round(start + (target - start) * ease);
    if (progress < 1) requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
}

// ═══════════════════════════════════════════════
//  MODAL: CREATE / EDIT
// ═══════════════════════════════════════════════
function openCreateModal() {
  taskForm.reset();
  taskIdInput.value = '';
  modalTitle.textContent = '✨ Create New Task';
  submitBtn.textContent  = 'Create Task';
  document.getElementById('titleError').textContent = '';
  taskModal.classList.add('open');
  taskTitle.focus();
}

function openEditModal(id) {
  const task = allTasks.find(t => t.id === id);
  if (!task) return;

  taskIdInput.value     = task.id;
  taskTitle.value       = task.title || '';
  taskDesc.value        = task.description || '';
  taskStatus.value      = task.status || 'TODO';
  taskPriority.value    = task.priority || 'MEDIUM';
  taskCategory.value    = task.category || '';
  taskDueDate.value     = task.dueDate || '';
  modalTitle.textContent  = '✏️ Edit Task';
  submitBtn.textContent   = 'Save Changes';
  document.getElementById('titleError').textContent = '';
  taskModal.classList.add('open');
  taskTitle.focus();
}

function closeTaskModal() {
  taskModal.classList.remove('open');
}

// Form submit
taskForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const title = taskTitle.value.trim();
  if (!title) {
    document.getElementById('titleError').textContent = 'Title is required.';
    taskTitle.focus();
    return;
  }
  document.getElementById('titleError').textContent = '';

  const data = {
    title,
    description: taskDesc.value.trim() || null,
    status:      taskStatus.value,
    priority:    taskPriority.value,
    category:    taskCategory.value.trim() || null,
    dueDate:     taskDueDate.value || null,
  };

  submitBtn.disabled = true;
  submitBtn.textContent = 'Saving…';

  try {
    const id = taskIdInput.value;
    if (id) {
      await updateTask(+id, data);
      showToast('✅ Task updated successfully!', 'success');
    } else {
      await createTask(data);
      showToast('🎉 Task created successfully!', 'success');
    }
    closeTaskModal();
    await fetchAll();
  } catch (err) {
    showToast('❌ Something went wrong. Try again.', 'error');
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = taskIdInput.value ? 'Save Changes' : 'Create Task';
  }
});

// ═══════════════════════════════════════════════
//  MODAL: DELETE CONFIRM
// ═══════════════════════════════════════════════
function openDeleteModal(id) {
  deleteTargetId = id;
  deleteModal.classList.add('open');
}

function closeDeleteModal() {
  deleteModal.classList.remove('open');
  deleteTargetId = null;
}

document.getElementById('deleteConfirmBtn').addEventListener('click', async () => {
  if (!deleteTargetId) return;
  try {
    await deleteTask(deleteTargetId);
    showToast('🗑️ Task deleted.', 'info');
    closeDeleteModal();
    await fetchAll();
  } catch {
    showToast('❌ Failed to delete task.', 'error');
  }
});

document.getElementById('deleteCancelBtn').addEventListener('click', closeDeleteModal);
deleteModal.addEventListener('click', e => { if (e.target === deleteModal) closeDeleteModal(); });

// ═══════════════════════════════════════════════
//  TOASTS
// ═══════════════════════════════════════════════
function showToast(msg, type = 'info') {
  const container = document.getElementById('toastContainer');
  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  toast.textContent = msg;
  container.appendChild(toast);
  setTimeout(() => {
    toast.classList.add('removing');
    setTimeout(() => toast.remove(), 300);
  }, 3500);
}

// ═══════════════════════════════════════════════
//  NAV FILTER
// ═══════════════════════════════════════════════
document.querySelectorAll('.nav-item').forEach(item => {
  item.addEventListener('click', e => {
    e.preventDefault();
    document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
    item.classList.add('active');
    currentFilter = item.dataset.filter;

    const titles = {
      'all':              ['All Tasks', 'Manage and track your tasks'],
      'status-TODO':      ['To Do', 'Tasks waiting to be started'],
      'status-IN_PROGRESS':['In Progress', 'Tasks currently being worked on'],
      'status-DONE':      ['Completed', 'Tasks you have finished'],
      'priority-HIGH':    ['High Priority', 'Urgent tasks needing attention'],
      'priority-MEDIUM':  ['Medium Priority', 'Normal priority tasks'],
      'priority-LOW':     ['Low Priority', 'Low urgency tasks'],
    };

    const [t, sub] = titles[currentFilter] || ['Tasks', ''];
    pageTitle.textContent    = t;
    pageSubtitle.textContent = sub;

    renderTasks();
  });
});

// ═══════════════════════════════════════════════
//  EVENT LISTENERS
// ═══════════════════════════════════════════════
document.getElementById('addTaskBtn').addEventListener('click', openCreateModal);
document.getElementById('emptyAddBtn').addEventListener('click', openCreateModal);
document.getElementById('modalClose').addEventListener('click', closeTaskModal);
document.getElementById('cancelBtn').addEventListener('click', closeTaskModal);
taskModal.addEventListener('click', e => { if (e.target === taskModal) closeTaskModal(); });

searchInput.addEventListener('input', renderTasks);

sortSelect.addEventListener('change', () => {
  currentSort = sortSelect.value;
  renderTasks();
});

document.getElementById('viewGrid').addEventListener('click', () => {
  currentView = 'grid';
  taskGrid.classList.remove('list-view');
  document.getElementById('viewGrid').classList.add('active');
  document.getElementById('viewList').classList.remove('active');
});

document.getElementById('viewList').addEventListener('click', () => {
  currentView = 'list';
  taskGrid.classList.add('list-view');
  document.getElementById('viewList').classList.add('active');
  document.getElementById('viewGrid').classList.remove('active');
});

// Keyboard: ESC closes modals
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    closeTaskModal();
    closeDeleteModal();
  }
});

// ═══════════════════════════════════════════════
//  INIT
// ═══════════════════════════════════════════════
initTheme();
fetchAll();
