const mongoose = require('mongoose');
const Task = require('../models/Task');

const allowedFields = ['title', 'description', 'priority', 'status', 'dueDate', 'completed'];

const validateTaskInput = (input, isUpdate = false) => {
  if (!input || Array.isArray(input) || typeof input !== 'object') {
    return { error: 'Request body must be a JSON object' };
  }

  const updates = {};

  for (const field of allowedFields) {
    if (Object.prototype.hasOwnProperty.call(input, field)) {
      updates[field] = input[field];
    }
  }

  if (isUpdate && Object.keys(updates).length === 0) {
    return { error: 'Provide at least one task field to update' };
  }

  if (!isUpdate && (!Object.prototype.hasOwnProperty.call(updates, 'title') || !updates.title)) {
    return { error: 'Title is required' };
  }

  if (Object.prototype.hasOwnProperty.call(updates, 'title')) {
    if (typeof updates.title !== 'string' || !updates.title.trim()) {
      return { error: 'Title must be a non-empty string' };
    }
    updates.title = updates.title.trim();
  }

  if (Object.prototype.hasOwnProperty.call(updates, 'description')) {
    if (typeof updates.description !== 'string') {
      return { error: 'Description must be a string' };
    }
    updates.description = updates.description.trim();
  }

  if (Object.prototype.hasOwnProperty.call(updates, 'priority')
    && !['Low', 'Medium', 'High'].includes(updates.priority)) {
    return { error: 'Priority must be Low, Medium, or High' };
  }

  if (Object.prototype.hasOwnProperty.call(updates, 'status')
    && !['Todo', 'In Progress', 'Done'].includes(updates.status)) {
    return { error: 'Status must be Todo, In Progress, or Done' };
  }

  if (Object.prototype.hasOwnProperty.call(updates, 'dueDate')) {
    if (updates.dueDate === '' || updates.dueDate === null) {
      updates.dueDate = null;
    } else {
      if (typeof updates.dueDate !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(updates.dueDate)) {
        return { error: 'Due date must use YYYY-MM-DD format' };
      }

      const dueDate = new Date(`${updates.dueDate}T00:00:00.000Z`);
      if (Number.isNaN(dueDate.getTime()) || dueDate.toISOString().slice(0, 10) !== updates.dueDate) {
        return { error: 'Due date must be a valid calendar date' };
      }
      updates.dueDate = dueDate;
    }
  }

  if (Object.prototype.hasOwnProperty.call(updates, 'completed') && typeof updates.completed !== 'boolean') {
    return { error: 'Completed must be a boolean' };
  }

  if (Object.prototype.hasOwnProperty.call(updates, 'status')
    && Object.prototype.hasOwnProperty.call(updates, 'completed')
    && updates.completed !== (updates.status === 'Done')) {
    return { error: 'Status and completed must agree' };
  }

  if (Object.prototype.hasOwnProperty.call(updates, 'status')) {
    updates.completed = updates.status === 'Done';
  } else if (Object.prototype.hasOwnProperty.call(updates, 'completed')) {
    updates.status = updates.completed ? 'Done' : 'Todo';
  }

  return { updates };
};

const getTasks = async (req, res, next) => {
  try {
    const tasks = await Task.find({ user: req.user._id }).sort({ createdAt: -1 });
    return res.status(200).json({ success: true, tasks });
  } catch (error) {
    return next(error);
  }
};

const createTask = async (req, res, next) => {
  try {
    const { updates, error } = validateTaskInput(req.body);

    if (error) {
      return res.status(400).json({ success: false, message: error });
    }

    const task = await Task.create({ ...updates, user: req.user._id });
    return res.status(201).json({ success: true, task });
  } catch (error) {
    return next(error);
  }
};

const updateTask = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid task ID' });
    }

    const { updates, error } = validateTaskInput(req.body, true);

    if (error) {
      return res.status(400).json({ success: false, message: error });
    }

    const task = await Task.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      updates,
      { new: true, runValidators: true }
    );

    if (!task) {
      return res.status(404).json({ success: false, message: 'Task not found' });
    }

    return res.status(200).json({ success: true, task });
  } catch (error) {
    return next(error);
  }
};

const deleteTask = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid task ID' });
    }

    const task = await Task.findOneAndDelete({ _id: req.params.id, user: req.user._id });

    if (!task) {
      return res.status(404).json({ success: false, message: 'Task not found' });
    }

    return res.status(200).json({ success: true, message: 'Task deleted' });
  } catch (error) {
    return next(error);
  }
};

module.exports = { getTasks, createTask, updateTask, deleteTask };
