const Project = require('../models/Project');
const Task = require('../models/Task');
const Team = require('../models/Team');
const Activity = require('../models/Activity');

// @desc Get dashboard statistics
// @route GET /api/dashboard/stats
exports.getStats = async (req, res) => {
  try {
    const totalProjects = await Project.countDocuments();
    const totalTasks = await Task.countDocuments();
    const totalTeams = await Team.countDocuments();
    
    const taskStatusStats = await Task.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } }
    ]);

    const projectStatusStats = await Project.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } }
    ]);

    res.status(200).json({
      totalProjects,
      totalTasks,
      totalTeams,
      taskStatusStats,
      projectStatusStats
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc Get recent activities
// @route GET /api/dashboard/activities
exports.getRecentActivities = async (req, res) => {
  try {
    const activities = await Activity.find()
      .populate('user', 'name email')
      .sort({ createdAt: -1 })
      .limit(10);

    res.status(200).json(activities);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};
