// ================================
// ui.js — DOM Update Helpers
// ================================

const UI = (() => {

  // Difficulty chip class
  function difficultyChipClass(difficulty) {
    return `chip difficulty-${difficulty}`;
  }

  // Difficulty icon
  function difficultyIcon(difficulty) {
    return { easy: '🟢', medium: '🟡', hard: '🔴' }[difficulty] || '⚪';
  }

  // Status label
  function statusLabel(status) {
    return { 'todo': 'To Do', 'in-progress': 'In Progress', 'completed': 'Completed' }[status] || status;
  }

  // Status CSS class
  function statusClass(status) {
    return status.replace('-', '_');
  }

  // Build chip HTML
  function chipHTML(task) {
    const time = task.estimatedTime ? `⏱ ${task.estimatedTime} min` : '';
    return `
      <span class="chip category">📁 ${task.category}</span>
      <span class="${difficultyChipClass(task.difficulty)}">${difficultyIcon(task.difficulty)} ${capitalize(task.difficulty)}</span>
      ${time ? `<span class="chip time">${time}</span>` : ''}
    `;
  }

  function capitalize(str) {
    return str ? str.charAt(0).toUpperCase() + str.slice(1) : '';
  }

  // Render a task card for the dashboard list
  function renderDashboardTask(task) {
    const el = document.createElement('div');
    el.className = `task-item status-${task.status}`;
    el.dataset.id = task.id;
    el.innerHTML = `
      <div class="task-item-name">${escapeHTML(task.name)}</div>
      <div class="task-item-meta">
        ${chipHTML(task)}
        <span class="task-item-status ${task.status.replace('-','_')}">${statusLabel(task.status)}</span>
      </div>
    `;
    return el;
  }

  // Render a board card
  function renderBoardCard(task) {
    const el = document.createElement('div');
    el.className = 'board-card';
    el.draggable = true;
    el.dataset.id = task.id;

    // Build action buttons based on current status
    let actions = '';
    if (task.status === 'todo') {
      actions = `
        <button class="btn-move progress" data-action="in-progress" data-id="${task.id}">▶ Start</button>
        <button class="btn-move complete" data-action="completed" data-id="${task.id}">✓ Done</button>
      `;
    } else if (task.status === 'in-progress') {
      actions = `
        <button class="btn-move" data-action="todo" data-id="${task.id}">← Back</button>
        <button class="btn-move complete" data-action="completed" data-id="${task.id}">✓ Done</button>
      `;
    } else {
      actions = `
        <button class="btn-move" data-action="todo" data-id="${task.id}">↺ Reopen</button>
      `;
    }

    el.innerHTML = `
      <div class="board-card-name">${escapeHTML(task.name)}</div>
      <div class="board-card-chips">${chipHTML(task)}</div>
      <div class="board-card-actions">
        ${actions}
        <button class="btn-delete" data-delete="${task.id}" title="Delete task">🗑</button>
      </div>
    `;
    return el;
  }

  function escapeHTML(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }

  // Show toast
  function showToast(message, icon = '✅') {
    let toast = document.getElementById('toast');
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'toast';
      toast.className = 'toast';
      document.body.appendChild(toast);
    }
    toast.innerHTML = `<span>${icon}</span> ${message}`;
    toast.classList.add('show');
    clearTimeout(toast._timer);
    toast._timer = setTimeout(() => toast.classList.remove('show'), 3000);
  }

  // Update stats in dashboard
  function updateStats(stats) {
    const el = (id) => document.getElementById(id);
    if (el('stat-total')) el('stat-total').textContent = stats.total;
    if (el('stat-inprogress')) el('stat-inprogress').textContent = stats.inProgress;
    if (el('stat-completed')) el('stat-completed').textContent = stats.completed;
  }

  return {
    renderDashboardTask,
    renderBoardCard,
    showToast,
    updateStats,
    chipHTML,
    statusLabel,
    capitalize,
    escapeHTML,
  };
})();