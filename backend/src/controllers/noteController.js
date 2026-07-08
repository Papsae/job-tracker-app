const asyncHandler = require('express-async-handler');
const Note = require('../models/Note');

const getNotes = asyncHandler(async (req, res) => {
  const notes = await Note.find({ user: req.user._id }).sort({ pinned: -1, updatedAt: -1 });
  res.json({ success: true, data: notes });
});

const getNote = asyncHandler(async (req, res) => {
  const note = await Note.findOne({ _id: req.params.id, user: req.user._id });
  if (!note) {
    res.status(404);
    throw new Error('Note not found');
  }
  res.json({ success: true, data: note });
});

const createNote = asyncHandler(async (req, res) => {
  const note = await Note.create({ ...req.body, user: req.user._id });
  res.status(201).json({ success: true, data: note });
});

const updateNote = asyncHandler(async (req, res) => {
  const note = await Note.findOne({ _id: req.params.id, user: req.user._id });
  if (!note) {
    res.status(404);
    throw new Error('Note not found');
  }
  Object.assign(note, req.body);
  await note.save();
  res.json({ success: true, data: note });
});

const deleteNote = asyncHandler(async (req, res) => {
  const note = await Note.findOneAndDelete({ _id: req.params.id, user: req.user._id });
  if (!note) {
    res.status(404);
    throw new Error('Note not found');
  }
  res.json({ success: true, message: 'Note deleted' });
});

module.exports = { getNotes, getNote, createNote, updateNote, deleteNote };
