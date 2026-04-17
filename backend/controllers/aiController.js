const Subject = require('../models/Subject');
const StudySession = require('../models/StudySession');

// The AI Logic Module
exports.generateSchedule = async (req, res) => {
  try {
    const { hoursPerDay } = req.body; // How many hours the user can study per day
    const userId = req.user.id;

    // Fetch all active subjects for this user
    const subjects = await Subject.findAll({ where: { userId } });

    if (!subjects || subjects.length === 0) {
      return res.status(400).json({ message: 'No subjects found. Please add subjects first.' });
    }

    // Clear old sessions for this user (for simplicity in regeneration)
    // First find all subject IDs
    const subjectIds = subjects.map(s => s.id);
    await StudySession.destroy({ where: { subjectId: subjectIds, completed: false } });

    // Calculate priority scores
    const now = new Date();
    
    let tasks = subjects.map(subject => {
      const remainingHours = subject.estimatedHours - subject.completedHours;
      if (remainingHours <= 0) return null; // Finished this subject

      const deadlineDate = new Date(subject.deadline);
      const daysUntilDeadline = Math.max(1, Math.ceil((deadlineDate - now) / (1000 * 60 * 60 * 24)));

      // AI Algorithm: Priority Score
      // Priority = (Difficulty * Remaining Hours) / Days Until Deadline
      const priorityScore = (subject.difficulty * remainingHours) / daysUntilDeadline;

      return {
        ...subject.toJSON(),
        remainingHours,
        daysUntilDeadline,
        priorityScore
      };
    }).filter(t => t !== null);

    // Sort tasks by priority descending
    tasks.sort((a, b) => b.priorityScore - a.priorityScore);

    const generatedSessions = [];
    let currentDate = new Date();
    let currentDayHoursUsed = 0;
    const dailyLimit = hoursPerDay || 4;

    // Distribute remaining hours into sessions
    for (let task of tasks) {
      let hoursLeftToAllocate = task.remainingHours;

      while (hoursLeftToAllocate > 0) {
        let availableHoursToday = dailyLimit - currentDayHoursUsed;

        if (availableHoursToday <= 0) {
          // Move to next day
          currentDate.setDate(currentDate.getDate() + 1);
          currentDayHoursUsed = 0;
          availableHoursToday = dailyLimit;
        }

        let allocated = Math.min(hoursLeftToAllocate, availableHoursToday);
        
        // Ensure we allocate in reasonable chunks (e.g., minimum 0.5 hours)
        if (allocated < 0.5 && hoursLeftToAllocate > 0.5) {
            allocated = 0.5;
        }

        generatedSessions.push({
          date: currentDate.toISOString().split('T')[0],
          allocatedHours: allocated,
          subjectId: task.id,
          subjectName: task.name // for response formatting
        });

        hoursLeftToAllocate -= allocated;
        currentDayHoursUsed += allocated;
      }
    }

    // Save generated sessions to DB
    for (let session of generatedSessions) {
      await StudySession.create({
        date: session.date,
        allocatedHours: session.allocatedHours,
        subjectId: session.subjectId
      });
    }

    res.json({ message: 'Schedule generated successfully', sessions: generatedSessions });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error generating schedule' });
  }
};

exports.getSchedule = async (req, res) => {
  try {
    const userId = req.user.id;
    const subjects = await Subject.findAll({ where: { userId } });
    const subjectIds = subjects.map(s => s.id);

    const sessions = await StudySession.findAll({
      where: { subjectId: subjectIds },
      include: [Subject],
      order: [['date', 'ASC']]
    });

    res.json(sessions);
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

        session.completed = true;
        await session.save();

        // Update the completed hours of the subject
        const subject = session.Subject;
        subject.completedHours += session.allocatedHours;
        await subject.save();

        res.json({ message: 'Session marked as complete', session });
    } catch(err) {
        res.status(500).json({ message: 'Server error' });
    }
}
