const Task = require('../models/Task');

function validateCreateTask(req, res, next) {
  const { title, description, status } = req.body;
  const errors = [];

  if (!title || !title.trim()) {
    errors.push('Title is required.');
  }

  if (!description || description.trim().length < 20) {
    errors.push('Description must be at least 20 characters long.');
  }

  if (status && !Task.VALID_STATUSES.includes(status)) {
    errors.push(`Status must be one of: ${Task.VALID_STATUSES.join(', ')}.`);
  }

  if (errors.length) {
    return res.status(400).json({ message: 'Validation failed', errors });
  }

  next();
}

function validateUpdateTask(req, res, next) {
  const { title, description, status } = req.body;
  const errors = [];

  if (title !== undefined && !title.trim()) {
    errors.push('Title cannot be empty.');
  }

  if (description !== undefined && description.trim().length < 20) {
    errors.push('Description must be at least 20 characters long.');
  }

  if (status !== undefined && !Task.VALID_STATUSES.includes(status)) {
    errors.push(`Status must be one of: ${Task.VALID_STATUSES.join(', ')}.`);
  }

  if (Object.keys(req.body).length === 0) {
    errors.push('Request body cannot be empty.');
  }

  if (errors.length) {
    return res.status(400).json({ message: 'Validation failed', errors });
  }

  next();
}

module.exports = { validateCreateTask, validateUpdateTask };
