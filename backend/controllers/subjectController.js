const Subject = require('../models/Subject');

exports.getSubjects = async (req, res) => {
  try {
    const subjects = await Subject.findAll({ where: { userId: req.user.id } });
    res.json(subjects);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

exports.addSubject = async (req, res) => {
  try {
    const { name, deadline, difficulty, estimatedHours } = req.body;
    const subject = await Subject.create({
      name,
      deadline,
      difficulty,
      estimatedHours,
      userId: req.user.id
    });
    res.status(201).json(subject);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

exports.updateSubject = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, deadline, difficulty, estimatedHours, completedHours } = req.body;

    const subject = await Subject.findOne({ where: { id, userId: req.user.id } });
    if (!subject) {
      return res.status(404).json({ message: 'Subject not found' });
    }

    if (name !== undefined) subject.name = name;
    if (deadline !== undefined) subject.deadline = deadline;
    if (difficulty !== undefined) subject.difficulty = difficulty;
    if (estimatedHours !== undefined) subject.estimatedHours = estimatedHours;
    if (completedHours !== undefined) subject.completedHours = completedHours;

    await subject.save();
    res.json(subject);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

exports.deleteSubject = async (req, res) => {
  try {
    const { id } = req.params;
    const subject = await Subject.findOne({ where: { id, userId: req.user.id } });
    if (!subject) {
      return res.status(404).json({ message: 'Subject not found' });
    }

    await subject.destroy();
    res.json({ message: 'Subject removed' });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};
