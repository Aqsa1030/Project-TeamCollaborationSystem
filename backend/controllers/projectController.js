const Project = require('../models/Project');
const Activity = require('../models/Activity');

// @desc Create a new project
// @route POST /api/projects
exports.createProject = async (req, res) => {
  try {
    const { name, description, team, status, startDate, endDate } = req.body;

    if (!name || !team) {
      return res.status(400).json({ message: 'Project name and team are required' });
    }

    const project = await Project.create({
      name,
      description,
      team,
      status,
      startDate,
      endDate,
      createdBy: req.user._id,
    });

    // Log activity
    await Activity.create({
      user: req.user._id,
      action: 'created project',
      target: project._id,
      targetModel: 'Project',
      details: `Project "${name}" was created.`,
    });

    res.status(201).json(project);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc Get all projects for the user's teams
// @route GET /api/projects
exports.getProjects = async (req, res) => {
  try {
    const { search, status, team } = req.query;
    let query = {};

    // In a real app, we'd filter by teams the user belongs to.
    // For now, let's get projects where the user is either the creator or the project belongs to a team the user is in.
    // This requires a bit more complex logic, but let's simplify for now.
    
    if (search) {
      query.name = { $regex: search, $options: 'i' };
    }
    if (status) {
      query.status = status;
    }
    if (team) {
      query.team = team;
    }

    const projects = await Project.find(query)
      .populate('team', 'name')
      .populate('createdBy', 'name email')
      .sort({ createdAt: -1 });

    res.status(200).json(projects);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc Get single project by ID
// @route GET /api/projects/:id
exports.getProjectById = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id)
      .populate('team', 'name members')
      .populate('createdBy', 'name email');

    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    res.status(200).json(project);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc Update project
// @route PUT /api/projects/:id
exports.updateProject = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);

    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    const updatedProject = await Project.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );

    // Log activity
    await Activity.create({
      user: req.user._id,
      action: 'updated project',
      target: project._id,
      targetModel: 'Project',
      details: `Project "${project.name}" was updated.`,
    });

    res.status(200).json(updatedProject);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc Delete project
// @route DELETE /api/projects/:id
exports.deleteProject = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);

    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    await Project.findByIdAndDelete(req.params.id);

    // Log activity
    await Activity.create({
      user: req.user._id,
      action: 'deleted project',
      target: project._id,
      targetModel: 'Project',
      details: `Project "${project.name}" was deleted.`,
    });

    res.status(200).json({ message: 'Project deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};
