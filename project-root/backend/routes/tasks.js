const express = require('express');
const router = express.Router();

const {
  getTasks,
  getTaskById,
  createTask,
  updateTask,
  deleteTask,
  getStats,
} = require('../controllers/taskController');
const { validateCreateTask, validateUpdateTask } = require('../middleware/validateTask');

// GET /tasks/stats must be declared before /:id so "stats" isn't treated as an id
router.get('/stats', getStats);

router.get('/', getTasks);
router.get('/:id', getTaskById);
router.post('/', validateCreateTask, createTask);
router.put('/:id', validateUpdateTask, updateTask);
router.delete('/:id', deleteTask);

module.exports = router;
