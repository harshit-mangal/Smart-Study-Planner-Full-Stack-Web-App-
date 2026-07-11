const Subject = require('../models/Subject');
const StudySession = require('../models/StudySession');
const User = require('../models/User');
const { calculatePriority, buildSchedule, generateInsights } = require('../services/scheduler');

exports.generateSchedule = async (req, res) => {
  try {
    const userId = req.user.id;
    const user = await User.findByPk(userId);

    const hoursPerDay = req.body.hoursPerDay ?? user.hoursPerDay ?? 4;
    const maxSessionHours = req.body.maxSessionHours ?? user.maxSessionHours ?? 2;
    const skipWeekends = req.body.skipWeekends ?? user.skipWeekends ?? false;

    if (req.body.hoursPerDay !== undefined) {
      user.hoursPerDay = hoursPerDay;
      user.maxSessionHours = maxSessionHours;
      user.skipWeekends = skipWeekends;
      await user.save();
    }

    const subjects = await Subject.findAll({ where: { userId } });

    if (!subjects.length) {
      return res.status(400).json({ message: 'No subjects found. Please add subjects first.' });
    }

    const subjectIds = subjects.map((s) => s.id);
    await StudySession.destroy({ where: { subjectId: subjectIds, completed: false } });

    const now = new Date();
    const tasks = subjects
      .map((s) => calculatePriority(s.toJSON(), now))
      .filter(Boolean);

    if (!tasks.length) {
      return res.status(400).json({ message: 'All subjects are already complete!' });
    }

    const generatedSessions = buildSchedule(tasks, {
      hoursPerDay,
      maxSessionHours,
      skipWeekends,
      startDate: now,
    });

    for (const session of generatedSessions) {
      await StudySession.create({
        date: session.date,
        allocatedHours: session.allocatedHours,
        subjectId: session.subjectId,
      });
    }

    const insights = generateInsights(subjects, generatedSessions);

    res.json({
      message: 'Schedule generated successfully',
      sessions: generatedSessions,
      insights,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error generating schedule' });
  }
};

exports.getSchedule = async (req, res) => {
  try {
    const userId = req.user.id;
    const subjects = await Subject.findAll({ where: { userId } });
    const subjectIds = subjects.map((s) => s.id);

    if (!subjectIds.length) {
      return res.json([]);
    }

    const sessions = await StudySession.findAll({
      where: { subjectId: subjectIds },
      include: [Subject],
      order: [['date', 'ASC']],
    });

    res.json(sessions);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

exports.getInsights = async (req, res) => {
  try {
    const userId = req.user.id;
    const subjects = await Subject.findAll({ where: { userId } });
    const subjectIds = subjects.map((s) => s.id);

    const sessions = subjectIds.length
      ? await StudySession.findAll({ where: { subjectId: subjectIds } })
      : [];

    res.json({ insights: generateInsights(subjects, sessions) });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

exports.markSessionComplete = async (req, res) => {
  try {
    const { id } = req.params;
    const session = await StudySession.findByPk(id, { include: [Subject] });

    if (!session || session.Subject.userId !== req.user.id) {
      return res.status(404).json({ message: 'Session not found' });
    }

    if (session.completed) {
      return res.json({ message: 'Session already complete', session });
    }

    session.completed = true;
    await session.save();

    const subject = session.Subject;
    subject.completedHours = Math.min(
      subject.estimatedHours,
      subject.completedHours + session.allocatedHours
    );
    await subject.save();

    res.json({ message: 'Session marked as complete', session });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};
