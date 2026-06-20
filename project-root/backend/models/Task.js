const { v4: uuidv4 } = require('uuid');
const db = require('../config/db');

const VALID_STATUSES = ['Pending', 'In Progress', 'Completed'];

/**
 * Task shape (matches the spec's Task Table):
 * { id, title, description, status, created_at }
 */
const Task = {
  VALID_STATUSES,

  getAll() {
    return db.get('tasks').value();
  },

  /**
   * Returns tasks after applying optional filtering, searching, sorting
   * and pagination. Used by the advanced version of GET /tasks.
   */
  query({ status, search, sortBy = 'created_at', order = 'desc', page, limit }) {
    let tasks = db.get('tasks').value();

    if (status) {
      tasks = tasks.filter((t) => t.status.toLowerCase() === status.toLowerCase());
    }

    if (search) {
      const term = search.toLowerCase();
      tasks = tasks.filter(
        (t) =>
          t.title.toLowerCase().includes(term) ||
          t.description.toLowerCase().includes(term)
      );
    }

    const sortField = ['created_at', 'title', 'status'].includes(sortBy) ? sortBy : 'created_at';
    tasks = [...tasks].sort((a, b) => {
      if (a[sortField] < b[sortField]) return order === 'asc' ? -1 : 1;
      if (a[sortField] > b[sortField]) return order === 'asc' ? 1 : -1;
      return 0;
    });

    const total = tasks.length;

    let pageNum = parseInt(page, 10);
    let limitNum = parseInt(limit, 10);
    if (!Number.isNaN(pageNum) && !Number.isNaN(limitNum) && pageNum > 0 && limitNum > 0) {
      const start = (pageNum - 1) * limitNum;
      tasks = tasks.slice(start, start + limitNum);
      return {
        data: tasks,
        pagination: { total, page: pageNum, limit: limitNum, totalPages: Math.ceil(total / limitNum) },
      };
    }

    return { data: tasks, pagination: { total, page: 1, limit: total, totalPages: 1 } };
  },

  findById(id) {
    return db.get('tasks').find({ id }).value();
  },

  create({ title, description, status }) {
    const task = {
      id: uuidv4(),
      title,
      description,
      status: status || 'Pending',
      created_at: new Date().toISOString(),
    };
    db.get('tasks').push(task).write();
    return task;
  },

  update(id, updates) {
    const task = db.get('tasks').find({ id });
    if (!task.value()) return null;
    task.assign(updates).write();
    return db.get('tasks').find({ id }).value();
  },

  remove(id) {
    const existed = Boolean(db.get('tasks').find({ id }).value());
    if (!existed) return false;
    db.set('tasks', db.get('tasks').value().filter((t) => t.id !== id)).write();
    return true;
  },

  stats() {
    const tasks = db.get('tasks').value();
    return {
      total: tasks.length,
      pending: tasks.filter((t) => t.status === 'Pending').length,
      inProgress: tasks.filter((t) => t.status === 'In Progress').length,
      completed: tasks.filter((t) => t.status === 'Completed').length,
    };
  },
};

module.exports = Task;
