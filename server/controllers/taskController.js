const Task = require('../models/Task');

const pick = (body) => {
  const out = {};
  ['title', 'description', 'status', 'priority', 'dueDate'].forEach((k) => {
    if (body[k] !== undefined) out[k] = body[k];
  });
  return out;
};
const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

exports.getTasks = async (req, res, next) => {
  try {
    const { status, priority, q } = req.query;
    const filter = { user: req.user._id };
    if (['todo', 'in-progress', 'done'].includes(status)) filter.status = status;
    if (['low', 'medium', 'high'].includes(priority)) filter.priority = priority;
    if (q) filter.title = { $regex: escapeRegex(String(q)), $options: 'i' };
    const tasks = await Task.find(filter).sort({ dueDate: 1, createdAt: -1 });
    res.json({ tasks });
  } catch (err) {
    next(err);
  }
};

exports.getStats = async (req, res, next) => {
  try {
    const mine = { user: req.user._id };
    const [total, inProgress, done, overdue] = await Promise.all([
      Task.countDocuments(mine),
      Task.countDocuments({ ...mine, status: 'in-progress' }),
      Task.countDocuments({ ...mine, status: 'done' }),
      Task.countDocuments({ ...mine, status: { $ne: 'done' }, dueDate: { $lt: new Date() } }),
    ]);
    res.json({ total, inProgress, done, overdue });
  } catch (err) {
    next(err);
  }
};

exports.getTask = async (req, res, next) => {
  try {
    const task = await Task.findOne({ _id: req.params.id, user: req.user._id });
    if (!task) return res.status(404).json({ message: 'Task not found' });
    res.json({ task });
  } catch (err) {
    next(err);
  }
};

exports.createTask = async (req, res, next) => {
  try {
    const task = await Task.create({ ...pick(req.body), user: req.user._id });
    res.status(201).json({ task });
  } catch (err) {
    next(err);
  }
};

exports.updateTask = async (req, res, next) => {
  try {
    const task = await Task.findOneAndUpdate({ _id: req.params.id, user: req.user._id }, pick(req.body), {
      new: true,
      runValidators: true,
    });
    if (!task) return res.status(404).json({ message: 'Task not found' });
    res.json({ task });
  } catch (err) {
    next(err);
  }
};

exports.deleteTask = async (req, res, next) => {
  try {
    const task = await Task.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!task) return res.status(404).json({ message: 'Task not found' });
    res.json({ message: 'Task deleted' });
  } catch (err) {
    next(err);
  }
};
