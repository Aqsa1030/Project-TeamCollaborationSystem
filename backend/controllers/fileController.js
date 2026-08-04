const File = require('../models/File');
const Activity = require('../models/Activity');
const fs = require('fs');
const path = require('path');

exports.uploadFile = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No file was uploaded' });
    }

    const { project } = req.body;
    const name = req.body.name || req.file.originalname;

    const file = await File.create({
      name,
      url: `/uploads/${req.file.filename}`,
      fileType: req.file.mimetype,
      size: req.file.size,
      storedFilename: req.file.filename,
      project: project ? project : undefined,
      uploadedBy: req.user._id,
    });

    await Activity.create({
      user: req.user._id,
      action: 'uploaded file',
      target: file._id,
      targetModel: 'Project',
      details: `File "${name}" was uploaded.`,
    });

    res.status(201).json(file);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.getProjectFiles = async (req, res) => {
  try {
    let query = {};
    if (req.params.projectId !== 'all') {
      query.project = req.params.projectId;
    }
    const files = await File.find(query)
      .populate('uploadedBy', 'name email')
      .populate('project', 'name')
      .sort({ createdAt: -1 });
    res.status(200).json(files);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.deleteFile = async (req, res) => {
  try {
    const file = await File.findById(req.params.id);
    if (!file) return res.status(404).json({ message: 'File not found' });

    if (file.storedFilename) {
      const filePath = path.join(__dirname, '..', 'uploads', file.storedFilename);
      fs.unlink(filePath, (err) => {
        if (err) console.error('Could not delete file from disk:', err.message);
      });
    }

    await File.findByIdAndDelete(req.params.id);
    res.status(200).json({ message: 'File deleted' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};