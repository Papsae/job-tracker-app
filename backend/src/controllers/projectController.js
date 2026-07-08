const asyncHandler = require('express-async-handler');
const Project = require('../models/Project');

const getProjects = asyncHandler(async (req, res) => {
  const projects = await Project.find({ user: req.user._id }).sort({ createdAt: -1 });
  res.json({ success: true, data: projects });
});

const createProject = asyncHandler(async (req, res) => {
  const project = await Project.create({ ...req.body, user: req.user._id });
  res.status(201).json({ success: true, data: project });
});

const updateProject = asyncHandler(async (req, res) => {
  const project = await Project.findOne({ _id: req.params.id, user: req.user._id });
  if (!project) {
    res.status(404);
    throw new Error('Project not found');
  }
  Object.assign(project, req.body);
  await project.save();
  res.json({ success: true, data: project });
});

const deleteProject = asyncHandler(async (req, res) => {
  const project = await Project.findOneAndDelete({ _id: req.params.id, user: req.user._id });
  if (!project) {
    res.status(404);
    throw new Error('Project not found');
  }
  res.json({ success: true, message: 'Project deleted' });
});

module.exports = { getProjects, createProject, updateProject, deleteProject };
