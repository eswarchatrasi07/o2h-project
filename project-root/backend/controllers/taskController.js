const Task = require('../models/Task');

/** GET /tasks — list all tasks, with optional filter/search/sort/pagination */
function getTasks(req, res) {
  const { status, search, sortBy, order, page, limit } = req.query;
  const result = Task.query({ status, search, sortBy, order, page, limit });
  res.json(result);
}

/** GET /tasks/:id — fetch a single task */
function getTaskById(req, res) {
  const task = Task.findById(req.params.id);
  if (!task) {
    return res.status(404).json({ message: `Task with id ${req.params.id} not found.` });
  }
  res.json(task);
}

/** POST /tasks — create a task */
function createTask(req, res) {
  const { title, description, status } = req.body;
  const task = Task.create({ title: title.trim(), description: description.trim(), status });
  res.status(201).json(task);
}

/** PUT /tasks/:id — update a task (status, title, description) */
function updateTask(req, res) {
  const existing = Task.findById(req.params.id);
  if (!existing) {
    return res.status(404).json({ message: `Task with id ${req.params.id} not found.` });
  }

  const updates = {};
  if (req.body.title !== undefined) updates.title = req.body.title.trim();
  if (req.body.description !== undefined) updates.description = req.body.description.trim();
  if (req.body.status !== undefined) updates.status = req.body.status;

  const updated = Task.update(req.params.id, updates);
  res.json(updated);
}

/** DELETE /tasks/:id — delete a task */
function deleteTask(req, res) {
  const removed = Task.remove(req.params.id);
  if (!removed) {
    return res.status(404).json({ message: `Task with id ${req.params.id} not found.` });
  }
  res.status(200).json({ message: 'Task deleted successfully.', id: req.params.id });
}

/** GET /tasks/stats — dashboard statistics (advanced version) */
function getStats(req, res) {
  res.json(Task.stats());
}

module.exports = { getTasks, getTaskById, createTask, updateTask, deleteTask, getStats };
