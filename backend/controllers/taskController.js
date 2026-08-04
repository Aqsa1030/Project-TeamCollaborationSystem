const Task = require('../models/Task');
const Activity = require('../models/Activity');
const Notification = require('../models/Notification');

// @desc Create a new task
// @route POST /api/tasks
exports.createTask = async (req, res) => {
  try {
    const { title, description, project, assignedTo, status, priority, dueDate } = req.body;

    if (!title || !project) {
      return res.status(400).json({ message: 'Task title and project are required' });
    }

    const task = await Task.create({
      title,
      description,
      project,
      assignedTo: assignedTo ? assignedTo : undefined,
      status,
      priority,
      dueDate,
      createdBy: req.user._id,
    });

    // Log activity
    await Activity.create({
      user: req.user._id,
      action: 'created task',
      target: task._id,
      targetModel: 'Task',
      details: `Task "${title}" was created.`,
    });

    // Notify assigned user
    if (assignedTo && assignedTo.toString() !== req.user._id.toString()) {
      await Notification.create({
        user: assignedTo,
        message: `You have been assigned a new task: ${title}`,
        type: 'info',
        link: `/tasks/${task._id}`,
      });
    }

    res.status(201).json(task);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc Get all tasks
// @route GET /api/tasks
exports.getTasks = async (req, res) => {
  try {
    const { search, status, priority, project, assignedTo } = req.query;
    let query = {};

    if (search) {
      query.title = { $regex: search, $options: 'i' };
    }
    if (status) {
      query.status = status;
    }
    if (priority) {
      query.priority = priority;
    }
    if (project) {
      query.project = project;
    }
    if (assignedTo) {
      query.assignedTo = assignedTo;
    }

    const tasks = await Task.find(query)
      .populate('project', 'name')
      .populate('assignedTo', 'name email')
      .populate('createdBy', 'name email')
      .sort({ createdAt: -1 });

    res.status(200).json(tasks);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc Get single task by ID
// @route GET /api/tasks/:id
exports.getTaskById = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id)
      .populate('project', 'name')
      .populate('assignedTo', 'name email')
      .populate('createdBy', 'name email');

    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    res.status(200).json(task);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc Update task
// @route PUT /api/tasks/:id
exports.updateTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    const updateData = { ...req.body };
    if (updateData.assignedTo === '') updateData.assignedTo = undefined;
    if (updateData.project === '') updateData.project = undefined;

    const updatedTask = await Task.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true }
    );

    // Log activity
    await Activity.create({
      user: req.user._id,
      action: 'updated task',
      target: task._id,
      targetModel: 'Task',
      details: `Task "${task.title}" was updated.`,
    });

    res.status(200).json(updatedTask);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc Delete task
// @route DELETE /api/tasks/:id
exports.deleteTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    await Task.findByIdAndDelete(req.params.id);

    // Log activity
    await Activity.create({
      user: req.user._id,
      action: 'deleted task',
      target: task._id,
      targetModel: 'Task',
      details: `Task "${task.title}" was deleted.`,
    });

    res.status(200).json({ message: 'Task deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc Add attachment to task
// @route POST /api/tasks/:id/attachments
exports.addAttachment = async (req, res) => {
  try {
    const { name, url, fileType } = req.body;
    const task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    task.attachments.push({ name, url, fileType });
    await task.save();

    res.status(200).json(task);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};