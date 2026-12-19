const express = require('express');
const { getTasks, createTask, updateTask, deleteTask } = require('../controller/taskController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect);

router.route('/').get(getTasks).post(createTask);

router.route('/:id').put(updateTask).delete(deleteTask);

module.exports = router;
