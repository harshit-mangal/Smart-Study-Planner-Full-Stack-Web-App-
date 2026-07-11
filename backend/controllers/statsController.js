const Subject = require('../models/Subject');
const StudySession = require('../models/StudySession');
const User = require('../models/User');
const { generateInsights, buildStats } = require('../services/scheduler');

exports.getDashboardStats = async (req, res) => {
  try {
    const userId = req.user.id;
    const user = await User.findByPk(userId, { attributes: { exclude: ['password'] } });

    const subjects = await Subject.findAll({ where: { userId } });
    const subjectIds = subjects.map((s) => s.id);

    const sessions = subjectIds.length
      ? await StudySession.findAll({
          where: { subjectId: subjectIds },
          include: [Subject],
          order: [['date', 'ASC']],
        })
      : [];

    const stats = buildStats(subjects, sessions);
    const insights = generateInsights(subjects, sessions);

    res.json({
      ...stats,
      insights,
      preferences: {
        hoursPerDay: user.hoursPerDay,
        maxSessionHours: user.maxSessionHours,
        skipWeekends: user.skipWeekends,
      },
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error fetching stats' });
  }
};
