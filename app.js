// ================================
// app.js — Main Application Logic
// ================================

document.addEventListener('DOMContentLoaded', () => {

  // Detect which page we're on
  const page = document.body.dataset.page;

  if (page === 'dashboard') initDashboard();
  if (page === 'add-task') initAddTask();
  if (page === 'board') initBoard();

});

// ============================
// DASHBOARD PAGE
// ============================
function initDashboard() {
  let selectedEnergy = null;

  // Update stats
  const stats = Storage.getStats();
  UI.updateStats(stats);

  // Load quote
  loadQuote();

  // Render task list
  renderDashboardTasks();

  // Energy button selection
  document.querySelectorAll('.energy-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.energy-btn').forEach(b => b.classList.remove('selected'));
      btn.classList.add('selected');
      selectedEnergy = btn.dataset.energy;
    });
  });

  // Start Now button
  document.getElementById('btn-start')?.addEventListener('click', () => {
    if (!selectedEnergy) {
      UI.showToast('Please select your energy level first', '⚡');
      return;
    }
    const result = AI.suggestTask(selectedEnergy);
    if (!result) {
      UI.showToast('No active tasks found. Add some tasks first!', '📋');
      return;
    }
    displayAIResult(result);
  });
}

function displayAIResult({ task, confidence, reason }) {
  const panel = document.getElementById('ai-result');
  if (!panel) return;

  document.getElementById('suggested-name').textContent = task.name;
  document.getElementById('confidence-pct').textContent = confidence + '%';
  document.getElementById('confidence-bar').style.width = confidence + '%';
  document.getElementById('ai-reason').textContent = reason;

  // Chips
  document.getElementById('suggested-chips').innerHTML = UI.chipHTML(task);

  panel.classList.remove('hidden');
  panel.classList.add('visible', 'ai-result');
  panel.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function renderDashboardTasks() {
  const container = document.getElementById('task-list-container');
  if (!container) return;

  const tasks = Storage.getAll();
  container.innerHTML = '';

  if (!tasks.length) {
    container.innerHTML = `
      <div class="empty-state">
        <div class="empty-icon">📋</div>
        <div class="empty-title">No tasks yet</div>
        <div class="empty-sub">Add your first task to get started</div>
        <a href="add-task.html">+ Add a Task</a>
      </div>
    `;
    return;
  }

  const grid = document.createElement('div');
  grid.className = 'task-list-grid';

  tasks.forEach(task => {
    grid.appendChild(UI.renderDashboardTask(task));
  });

  container.appendChild(grid);
}

async function loadQuote() {
  const el = document.getElementById('quote-display');
  if (!el) return;

  el.innerHTML = '<div class="quote-loader"><div class="spinner" style="border-color:rgba(255,255,255,0.3);border-top-color:white;"></div> Loading inspiration...</div>';

  try {
    const res = await fetch('https://api.quotable.io/random?tags=motivational|success|inspirational');
    if (!res.ok) throw new Error('API error');
    const data = await res.json();
    el.innerHTML = `
      <div class="quote-text">${data.content}</div>
      <div class="quote-author">— ${data.author}</div>
    `;
  } catch {
    // Fallback quotes
    const fallbacks = [
      { content: "The secret of getting ahead is getting started.", author: "Mark Twain" },
      { content: "Focus on being productive instead of busy.", author: "Tim Ferriss" },
      { content: "You don't have to be great to start, but you have to start to be great.", author: "Zig Ziglar" },
    ];
    const q = fallbacks[Math.floor(Math.random() * fallbacks.length)];
    el.innerHTML = `
      <div class="quote-text">${q.content}</div>
      <div class="quote-author">— ${q.author}</div>
    `;
  }
}

// ============================
// ADD TASK PAGE
// ============================
function initAddTask() {
  let selectedDifficulty = '';

  // Difficulty buttons
  document.querySelectorAll('.diff-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.diff-btn').forEach(b => {
        b.classList.remove('active-easy', 'active-medium', 'active-hard');
      });
      const val = btn.dataset.value;
      selectedDifficulty = val;
      btn.classList.add(`active-${val}`);
    });
  });

  // Form submission
  document.getElementById('task-form')?.addEventListener('submit', (e) => {
    e.preventDefault();

    const name = document.getElementById('task-name').value.trim();
    const category = document.getElementById('task-category').value;
    const estimatedTime = document.getElementById('task-time').value;

    if (!name) {
      UI.showToast('Please enter a task name', '⚠️');
      return;
    }
    if (!selectedDifficulty) {
      UI.showToast('Please select a difficulty level', '⚠️');
      return;
    }
    if (!estimatedTime || estimatedTime <= 0) {
      UI.showToast('Please enter a valid estimated time', '⚠️');
      return;
    }

    const task = Storage.addTask({ name, category, difficulty: selectedDifficulty, estimatedTime: Number(estimatedTime) });

    UI.showToast(`"${task.name}" added successfully!`, '✅');

    // Reset form
    e.target.reset();
    selectedDifficulty = '';
    document.querySelectorAll('.diff-btn').forEach(b => {
      b.classList.remove('active-easy', 'active-medium', 'active-hard');
    });

    // Redirect to dashboard after short delay
    setTimeout(() => {
      window.location.href = 'index.html';
    }, 1500);
  });
}

// ============================
// BOARD PAGE
// ============================
function initBoard() {
  renderBoard();
}

function renderBoard() {
  const tasks = Storage.getAll();

  const columns = {
    'todo': document.getElementById('col-todo'),
    'in-progress': document.getElementById('col-inprogress'),
    'completed': document.getElementById('col-completed'),
  };

  // Clear card areas
  Object.values(columns).forEach(col => {
    const area = col?.querySelector('.board-cards');
    if (area) area.innerHTML = '';
  });

  // Count per column
  const counts = { todo: 0, 'in-progress': 0, completed: 0 };
  tasks.forEach(t => { counts[t.status] = (counts[t.status] || 0) + 1; });

  // Update counts
  document.getElementById('count-todo').textContent = counts.todo || 0;
  document.getElementById('count-inprogress').textContent = counts['in-progress'] || 0;
  document.getElementById('count-completed').textContent = counts.completed || 0;

  // Render cards
  tasks.forEach(task => {
    const colEl = columns[task.status];
    if (!colEl) return;
    const area = colEl.querySelector('.board-cards');
    const card = UI.renderBoardCard(task);

    // Drag events
    card.addEventListener('dragstart', onDragStart);
    card.addEventListener('dragend', onDragEnd);

    // Button events
    card.querySelectorAll('.btn-move').forEach(btn => {
      btn.addEventListener('click', () => {
        Storage.updateStatus(btn.dataset.id, btn.dataset.action);
        renderBoard();
        UI.showToast(`Task moved to ${UI.statusLabel(btn.dataset.action)}`, '↗️');
      });
    });

    card.querySelectorAll('[data-delete]').forEach(btn => {
      btn.addEventListener('click', () => {
        Storage.deleteTask(btn.dataset.delete);
        renderBoard();
        UI.showToast('Task deleted', '🗑');
      });
    });

    area.appendChild(card);
  });

  // Show empty states
  Object.entries(columns).forEach(([status, col]) => {
    const area = col?.querySelector('.board-cards');
    if (area && !area.children.length) {
      area.innerHTML = `<div class="col-empty"><div class="col-empty-icon">📭</div>No tasks here</div>`;
    }
  });

  // Setup drop zones
  Object.entries(columns).forEach(([status, col]) => {
    if (!col) return;
    col.addEventListener('dragover', onDragOver);
    col.addEventListener('dragleave', onDragLeave);
    col.addEventListener('drop', (e) => onDrop(e, status));
  });
}

// Drag & Drop
let draggedId = null;

function onDragStart(e) {
  draggedId = e.currentTarget.dataset.id;
  e.currentTarget.classList.add('dragging');
  e.dataTransfer.effectAllowed = 'move';
}

function onDragEnd(e) {
  e.currentTarget.classList.remove('dragging');
}

function onDragOver(e) {
  e.preventDefault();
  e.currentTarget.classList.add('drag-over');
  e.dataTransfer.dropEffect = 'move';
}

function onDragLeave(e) {
  e.currentTarget.classList.remove('drag-over');
}

function onDrop(e, status) {
  e.preventDefault();
  e.currentTarget.classList.remove('drag-over');
  if (draggedId) {
    Storage.updateStatus(draggedId, status);
    renderBoard();
    UI.showToast(`Moved to ${UI.statusLabel(status)}`, '↗️');
    draggedId = null;
  }
}