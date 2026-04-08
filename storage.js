// ================================
// storage.js — localStorage Module
// ================================

const Storage = (() => {
  const TASKS_KEY = 'taskiq_tasks';

  function getAll() {
    try {
      return JSON.parse(localStorage.getItem(TASKS_KEY)) || [];
    } catch {
      return [];
    }
  }

  function save(tasks) {
    localStorage.setItem(TASKS_KEY, JSON.stringify(tasks));
  }

  function addTask(task) {
    const tasks = getAll();
    task.id = 'task_' + Date.now() + '_' + Math.random().toString(36).slice(2, 7);
    task.status = 'todo'; // todo | in-progress | completed
    task.createdAt = new Date().toISOString();
    tasks.push(task);
    save(tasks);
    return task;
  }

  function updateStatus(id, status) {
    const tasks = getAll();
    const idx = tasks.findIndex(t => t.id === id);
    if (idx !== -1) {
      tasks[idx].status = status;
      tasks[idx].updatedAt = new Date().toISOString();
      save(tasks);
      return tasks[idx];
    }
    return null;
  }

  function deleteTask(id) {
    const tasks = getAll().filter(t => t.id !== id);
    save(tasks);
  }

  function getByStatus(status) {
    return getAll().filter(t => t.status === status);
  }

  function getStats() {
    const all = getAll();
    return {
      total: all.length,
      todo: all.filter(t => t.status === 'todo').length,
      inProgress: all.filter(t => t.status === 'in-progress').length,
      completed: all.filter(t => t.status === 'completed').length,
    };
  }

  return { getAll, addTask, updateStatus, deleteTask, getByStatus, getStats };
})();